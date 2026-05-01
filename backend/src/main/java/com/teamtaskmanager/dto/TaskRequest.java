package com.teamtaskmanager.dto;

import com.teamtaskmanager.model.TaskPriority;
import com.teamtaskmanager.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskRequest(
        @NotNull Long projectId,
        @NotBlank @Size(max = 160) String title,
        @Size(max = 1400) String description,
        @NotNull Long assignedToId,
        TaskStatus status,
        TaskPriority priority,
        @NotNull LocalDate dueDate
) {
}
