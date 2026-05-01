package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.TaskRequest;
import com.teamtaskmanager.dto.TaskResponse;
import com.teamtaskmanager.dto.TaskStatusRequest;
import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Project;
import com.teamtaskmanager.model.Role;
import com.teamtaskmanager.model.TaskItem;
import com.teamtaskmanager.model.TaskPriority;
import com.teamtaskmanager.model.TaskStatus;
import com.teamtaskmanager.repository.AppUserRepository;
import com.teamtaskmanager.repository.ProjectMemberRepository;
import com.teamtaskmanager.repository.ProjectRepository;
import com.teamtaskmanager.repository.TaskItemRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskItemRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final AppUserRepository userRepository;
    private final UserContextService userContextService;
    private final TaskManagerMapper mapper;

    public TaskService(
            TaskItemRepository taskRepository,
            ProjectRepository projectRepository,
            ProjectMemberRepository projectMemberRepository,
            AppUserRepository userRepository,
            UserContextService userContextService,
            TaskManagerMapper mapper
    ) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.userRepository = userRepository;
        this.userContextService = userContextService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(Long projectId, Boolean mine, TaskStatus status) {
        AppUser currentUser = userContextService.getCurrentUser();
        List<TaskItem> tasks = isAdmin(currentUser)
                ? taskRepository.findAllByOrderByDueDateAscCreatedAtDesc()
                : taskRepository.findVisibleToUser(currentUser.getId());

        return tasks.stream()
                .filter(task -> projectId == null || task.getProject().getId().equals(projectId))
                .filter(task -> !Boolean.TRUE.equals(mine) || task.getAssignedTo().getId().equals(currentUser.getId()))
                .filter(task -> status == null || task.getStatus() == status)
                .map(mapper::toTaskResponse)
                .toList();
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request) {
        AppUser currentUser = userContextService.getCurrentUser();
        requireAdmin(currentUser);

        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        AppUser assignedTo = userRepository.findById(request.assignedToId())
                .orElseThrow(() -> new IllegalArgumentException("Assigned user not found"));
        ensureProjectMember(project, assignedTo);

        Instant now = Instant.now();
        TaskItem task = taskRepository.save(TaskItem.builder()
                .project(project)
                .title(request.title().trim())
                .description(normalize(request.description()))
                .assignedTo(assignedTo)
                .createdBy(currentUser)
                .status(request.status() == null ? TaskStatus.TODO : request.status())
                .priority(request.priority() == null ? TaskPriority.MEDIUM : request.priority())
                .dueDate(request.dueDate())
                .createdAt(now)
                .updatedAt(now)
                .build());

        return mapper.toTaskResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, TaskRequest request) {
        AppUser currentUser = userContextService.getCurrentUser();
        requireAdmin(currentUser);

        TaskItem task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        AppUser assignedTo = userRepository.findById(request.assignedToId())
                .orElseThrow(() -> new IllegalArgumentException("Assigned user not found"));
        ensureProjectMember(project, assignedTo);

        task.setProject(project);
        task.setTitle(request.title().trim());
        task.setDescription(normalize(request.description()));
        task.setAssignedTo(assignedTo);
        task.setStatus(request.status() == null ? task.getStatus() : request.status());
        task.setPriority(request.priority() == null ? task.getPriority() : request.priority());
        task.setDueDate(request.dueDate());
        task.setUpdatedAt(Instant.now());

        return mapper.toTaskResponse(task);
    }

    @Transactional
    public TaskResponse updateStatus(Long taskId, TaskStatusRequest request) {
        AppUser currentUser = userContextService.getCurrentUser();
        TaskItem task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        if (!isAdmin(currentUser) && !task.getAssignedTo().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Members can only update tasks assigned to them");
        }

        task.setStatus(request.status());
        task.setUpdatedAt(Instant.now());
        return mapper.toTaskResponse(task);
    }

    @Transactional
    public void deleteTask(Long taskId) {
        AppUser currentUser = userContextService.getCurrentUser();
        requireAdmin(currentUser);

        if (!taskRepository.existsById(taskId)) {
            throw new IllegalArgumentException("Task not found");
        }
        taskRepository.deleteById(taskId);
    }

    private void ensureProjectMember(Project project, AppUser user) {
        boolean isOwner = project.getOwner().getId().equals(user.getId());
        boolean isMember = projectMemberRepository.existsByProjectIdAndUserId(project.getId(), user.getId());
        if (!isOwner && !isMember) {
            throw new IllegalArgumentException("Assigned user must belong to the project team");
        }
    }

    private boolean isAdmin(AppUser user) {
        return user.getRole() == Role.ADMIN;
    }

    private void requireAdmin(AppUser user) {
        if (!isAdmin(user)) {
            throw new AccessDeniedException("Only admins can manage tasks");
        }
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }
}
