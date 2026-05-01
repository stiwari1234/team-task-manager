package com.teamtaskmanager.dto;

import com.teamtaskmanager.model.TaskPriority;
import com.teamtaskmanager.model.TaskStatus;
import java.time.Instant;
import java.time.LocalDate;

public record TaskResponse(
        Long id,
        Long projectId,
        String projectName,
        String title,
        String description,
        UserSummaryResponse assignedTo,
        UserSummaryResponse createdBy,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueDate,
        boolean overdue,
        Instant createdAt,
        Instant updatedAt
) {
}
