package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.ProjectResponse;
import com.teamtaskmanager.dto.TaskResponse;
import com.teamtaskmanager.dto.UserSummaryResponse;
import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Project;
import com.teamtaskmanager.model.TaskItem;
import com.teamtaskmanager.model.TaskStatus;
import java.time.LocalDate;
import org.springframework.stereotype.Component;

@Component
public class TaskManagerMapper {

    public UserSummaryResponse toUserSummary(AppUser user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
        );
    }

    public ProjectResponse toProjectResponse(Project project) {
        LocalDate today = LocalDate.now();
        int totalTasks = project.getTasks().size();
        int completedTasks = (int) project.getTasks().stream()
                .filter(task -> task.getStatus() == TaskStatus.DONE)
                .count();
        int overdueTasks = (int) project.getTasks().stream()
                .filter(task -> task.getStatus() != TaskStatus.DONE)
                .filter(task -> task.getDueDate().isBefore(today))
                .count();
        int progress = totalTasks == 0 ? 0 : Math.round((completedTasks * 100f) / totalTasks);

        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getDueDate(),
                project.getCreatedAt(),
                toUserSummary(project.getOwner()),
                project.getMembers().stream()
                        .map(member -> toUserSummary(member.getUser()))
                        .toList(),
                totalTasks,
                completedTasks,
                overdueTasks,
                progress
        );
    }

    public TaskResponse toTaskResponse(TaskItem task) {
        boolean overdue = task.getStatus() != TaskStatus.DONE && task.getDueDate().isBefore(LocalDate.now());

        return new TaskResponse(
                task.getId(),
                task.getProject().getId(),
                task.getProject().getName(),
                task.getTitle(),
                task.getDescription(),
                toUserSummary(task.getAssignedTo()),
                toUserSummary(task.getCreatedBy()),
                task.getStatus(),
                task.getPriority(),
                task.getDueDate(),
                overdue,
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
