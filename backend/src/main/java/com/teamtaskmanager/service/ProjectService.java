package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.ProjectMemberRequest;
import com.teamtaskmanager.dto.ProjectRequest;
import com.teamtaskmanager.dto.ProjectResponse;
import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Project;
import com.teamtaskmanager.model.ProjectMember;
import com.teamtaskmanager.model.Role;
import com.teamtaskmanager.repository.AppUserRepository;
import com.teamtaskmanager.repository.ProjectRepository;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final AppUserRepository userRepository;
    private final UserContextService userContextService;
    private final TaskManagerMapper mapper;

    public ProjectService(
            ProjectRepository projectRepository,
            AppUserRepository userRepository,
            UserContextService userContextService,
            TaskManagerMapper mapper
    ) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.userContextService = userContextService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjects() {
        AppUser currentUser = userContextService.getCurrentUser();
        List<Project> projects = isAdmin(currentUser)
                ? projectRepository.findAllByOrderByCreatedAtDesc()
                : projectRepository.findVisibleToUser(currentUser.getId());

        return projects.stream().map(mapper::toProjectResponse).toList();
    }

    @Transactional
    public ProjectResponse createProject(ProjectRequest request) {
        AppUser currentUser = userContextService.getCurrentUser();
        requireAdmin(currentUser);

        Project project = projectRepository.save(Project.builder()
                .name(request.name().trim())
                .description(normalize(request.description()))
                .dueDate(request.dueDate())
                .owner(currentUser)
                .createdAt(Instant.now())
                .build());

        syncMembers(project, request.memberIds(), currentUser);
        return mapper.toProjectResponse(project);
    }

    @Transactional
    public ProjectResponse updateMembers(Long projectId, ProjectMemberRequest request) {
        AppUser currentUser = userContextService.getCurrentUser();
        requireAdmin(currentUser);

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        syncMembers(project, request.memberIds(), project.getOwner());
        return mapper.toProjectResponse(project);
    }

    @Transactional(readOnly = true)
    public Project getVisibleProject(Long projectId, AppUser currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        if (isAdmin(currentUser)
                || project.getOwner().getId().equals(currentUser.getId())
                || project.getMembers().stream().anyMatch(member -> member.getUser().getId().equals(currentUser.getId()))) {
            return project;
        }

        throw new AccessDeniedException("You do not have access to this project");
    }

    private void syncMembers(Project project, List<Long> memberIds, AppUser requiredMember) {
        Set<Long> ids = new HashSet<>();
        ids.add(requiredMember.getId());
        if (memberIds != null) {
            ids.addAll(memberIds);
        }

        List<AppUser> users = userRepository.findAllById(ids);
        if (users.size() != ids.size()) {
            throw new IllegalArgumentException("One or more selected team members do not exist");
        }

        Set<Long> desiredIds = users.stream().map(AppUser::getId).collect(Collectors.toSet());
        project.getMembers().removeIf(member -> !desiredIds.contains(member.getUser().getId()));

        Map<Long, ProjectMember> existingMembers = project.getMembers().stream()
                .collect(Collectors.toMap(member -> member.getUser().getId(), Function.identity()));

        users.stream()
                .filter(user -> !existingMembers.containsKey(user.getId()))
                .forEach(user -> project.getMembers().add(ProjectMember.builder()
                        .project(project)
                        .user(user)
                        .joinedAt(Instant.now())
                        .build()));
    }

    private boolean isAdmin(AppUser user) {
        return user.getRole() == Role.ADMIN;
    }

    private void requireAdmin(AppUser user) {
        if (!isAdmin(user)) {
            throw new AccessDeniedException("Only admins can manage projects");
        }
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }
}
