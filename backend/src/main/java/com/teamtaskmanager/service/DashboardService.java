package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.DashboardResponse;
import com.teamtaskmanager.dto.DashboardSummaryResponse;
import com.teamtaskmanager.dto.ProjectResponse;
import com.teamtaskmanager.dto.TaskResponse;
import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Project;
import com.teamtaskmanager.model.Role;
import com.teamtaskmanager.model.TaskItem;
import com.teamtaskmanager.model.TaskStatus;
import com.teamtaskmanager.repository.ProjectRepository;
import com.teamtaskmanager.repository.TaskItemRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final TaskItemRepository taskRepository;
    private final UserContextService userContextService;
    private final TaskManagerMapper mapper;

    public DashboardService(
            ProjectRepository projectRepository,
            TaskItemRepository taskRepository,
            UserContextService userContextService,
            TaskManagerMapper mapper
    ) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.userContextService = userContextService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        AppUser currentUser = userContextService.getCurrentUser();
        boolean admin = currentUser.getRole() == Role.ADMIN;
        LocalDate today = LocalDate.now();
        LocalDate dueSoonEnd = today.plusDays(7);

        List<Project> projects = admin
                ? projectRepository.findAllByOrderByCreatedAtDesc()
                : projectRepository.findVisibleToUser(currentUser.getId());
        List<TaskItem> tasks = admin
                ? taskRepository.findAllByOrderByDueDateAscCreatedAtDesc()
                : taskRepository.findVisibleToUser(currentUser.getId());

        int totalTasks = tasks.size();
        int completedTasks = countStatus(tasks, TaskStatus.DONE);
        int todoTasks = countStatus(tasks, TaskStatus.TODO);
        int inProgressTasks = countStatus(tasks, TaskStatus.IN_PROGRESS);
        int reviewTasks = countStatus(tasks, TaskStatus.REVIEW);
        int overdueTasks = (int) tasks.stream()
                .filter(task -> task.getStatus() != TaskStatus.DONE)
                .filter(task -> task.getDueDate().isBefore(today))
                .count();
        int dueSoonTasks = (int) tasks.stream()
                .filter(task -> task.getStatus() != TaskStatus.DONE)
                .filter(task -> !task.getDueDate().isBefore(today) && !task.getDueDate().isAfter(dueSoonEnd))
                .count();
        int assignedToMe = (int) tasks.stream()
                .filter(task -> task.getAssignedTo().getId().equals(currentUser.getId()))
                .count();
        int completionRate = totalTasks == 0 ? 0 : Math.round((completedTasks * 100f) / totalTasks);

        List<TaskResponse> upcoming = tasks.stream()
                .filter(task -> task.getStatus() != TaskStatus.DONE)
                .filter(task -> !task.getDueDate().isBefore(today))
                .limit(6)
                .map(mapper::toTaskResponse)
                .toList();
        List<TaskResponse> overdue = tasks.stream()
                .filter(task -> task.getStatus() != TaskStatus.DONE)
                .filter(task -> task.getDueDate().isBefore(today))
                .limit(6)
                .map(mapper::toTaskResponse)
                .toList();

        return new DashboardResponse(
                currentUser.getFullName(),
                currentUser.getRole(),
                new DashboardSummaryResponse(
                        projects.size(),
                        totalTasks,
                        assignedToMe,
                        todoTasks,
                        inProgressTasks,
                        reviewTasks,
                        completedTasks,
                        overdueTasks,
                        dueSoonTasks,
                        completionRate
                ),
                projects.stream().limit(5).map(mapper::toProjectResponse).toList(),
                upcoming,
                overdue,
                buildInsights(projects, tasks, overdueTasks, dueSoonTasks, completionRate, admin)
        );
    }

    private int countStatus(List<TaskItem> tasks, TaskStatus status) {
        return (int) tasks.stream().filter(task -> task.getStatus() == status).count();
    }

    private List<String> buildInsights(
            List<Project> projects,
            List<TaskItem> tasks,
            int overdueTasks,
            int dueSoonTasks,
            int completionRate,
            boolean admin
    ) {
        List<String> insights = new ArrayList<>();

        if (projects.isEmpty()) {
            insights.add(admin
                    ? "Create the first project and add members to begin tracking team delivery."
                    : "You are not assigned to a project yet. Ask an admin to add you to a team.");
            return insights;
        }

        if (overdueTasks > 0) {
            insights.add(overdueTasks + " task" + plural(overdueTasks) + " need attention because the due date has passed.");
        }

        if (dueSoonTasks > 0) {
            insights.add(dueSoonTasks + " active task" + plural(dueSoonTasks) + " are due within the next 7 days.");
        }

        tasks.stream()
                .filter(task -> task.getStatus() == TaskStatus.REVIEW)
                .findFirst()
                .ifPresent(task -> insights.add("Review queue has work ready for approval, starting with \"" + task.getTitle() + "\"."));

        if (completionRate >= 70) {
            insights.add("Completion is strong at " + completionRate + "%. Keep high-priority work moving before adding scope.");
        } else if (!tasks.isEmpty()) {
            insights.add("Completion is at " + completionRate + "%. Move one in-progress task to done to improve delivery health.");
        }

        return insights;
    }

    private String plural(int count) {
        return count == 1 ? "" : "s";
    }
}
