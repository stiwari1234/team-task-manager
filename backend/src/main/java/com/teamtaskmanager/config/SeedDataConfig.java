package com.teamtaskmanager.config;

import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Project;
import com.teamtaskmanager.model.ProjectMember;
import com.teamtaskmanager.model.Role;
import com.teamtaskmanager.model.TaskItem;
import com.teamtaskmanager.model.TaskPriority;
import com.teamtaskmanager.model.TaskStatus;
import com.teamtaskmanager.repository.AppUserRepository;
import com.teamtaskmanager.repository.ProjectRepository;
import com.teamtaskmanager.repository.TaskItemRepository;
import java.time.Instant;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedDataConfig {

    @Bean
    CommandLineRunner seedStarterUser(
            AppUserRepository userRepository,
            ProjectRepository projectRepository,
            TaskItemRepository taskRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (userRepository.existsByEmailIgnoreCase("admin@taskmanager.dev")) {
                return;
            }

            AppUser admin = userRepository.save(AppUser.builder()
                    .fullName("Avery Admin")
                    .email("admin@taskmanager.dev")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .role(Role.ADMIN)
                    .createdAt(Instant.now())
                    .build());

            AppUser maya = userRepository.save(AppUser.builder()
                    .fullName("Maya Member")
                    .email("maya@taskmanager.dev")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .role(Role.MEMBER)
                    .createdAt(Instant.now())
                    .build());

            AppUser jordan = userRepository.save(AppUser.builder()
                    .fullName("Jordan Member")
                    .email("jordan@taskmanager.dev")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .role(Role.MEMBER)
                    .createdAt(Instant.now())
                    .build());

            Project launch = projectRepository.save(Project.builder()
                    .name("Website Launch")
                    .description("Coordinate the public launch checklist, marketing pages, QA, and release readiness.")
                    .dueDate(LocalDate.now().plusDays(14))
                    .owner(admin)
                    .createdAt(Instant.now())
                    .build());
            addMember(launch, admin);
            addMember(launch, maya);
            addMember(launch, jordan);
            projectRepository.save(launch);

            Project mobile = projectRepository.save(Project.builder()
                    .name("Mobile Sprint")
                    .description("Plan the next mobile app iteration with focused delivery milestones.")
                    .dueDate(LocalDate.now().plusDays(24))
                    .owner(admin)
                    .createdAt(Instant.now())
                    .build());
            addMember(mobile, admin);
            addMember(mobile, maya);
            projectRepository.save(mobile);

            taskRepository.save(TaskItem.builder()
                    .project(launch)
                    .title("Finalize authentication screens")
                    .description("Review signup/login UX, validation messages, and empty-state copy.")
                    .assignedTo(maya)
                    .createdBy(admin)
                    .status(TaskStatus.IN_PROGRESS)
                    .priority(TaskPriority.HIGH)
                    .dueDate(LocalDate.now().plusDays(3))
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build());

            taskRepository.save(TaskItem.builder()
                    .project(launch)
                    .title("Create deployment checklist")
                    .description("Document Railway variables, health checks, database setup, and rollback notes.")
                    .assignedTo(jordan)
                    .createdBy(admin)
                    .status(TaskStatus.TODO)
                    .priority(TaskPriority.URGENT)
                    .dueDate(LocalDate.now().minusDays(1))
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build());

            taskRepository.save(TaskItem.builder()
                    .project(launch)
                    .title("QA production dashboard")
                    .description("Verify metrics, overdue filters, and task status updates before launch.")
                    .assignedTo(admin)
                    .createdBy(admin)
                    .status(TaskStatus.REVIEW)
                    .priority(TaskPriority.MEDIUM)
                    .dueDate(LocalDate.now().plusDays(5))
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build());

            taskRepository.save(TaskItem.builder()
                    .project(mobile)
                    .title("Draft sprint backlog")
                    .description("Select the first set of mobile tasks and assign initial owners.")
                    .assignedTo(maya)
                    .createdBy(admin)
                    .status(TaskStatus.DONE)
                    .priority(TaskPriority.MEDIUM)
                    .dueDate(LocalDate.now().minusDays(2))
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build());
        };
    }

    private void addMember(Project project, AppUser user) {
        project.getMembers().add(ProjectMember.builder()
                .project(project)
                .user(user)
                .joinedAt(Instant.now())
                .build());
    }
}
