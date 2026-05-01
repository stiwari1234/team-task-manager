package com.teamtaskmanager.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        LocalDate dueDate,
        Instant createdAt,
        UserSummaryResponse owner,
        List<UserSummaryResponse> members,
        int totalTasks,
        int completedTasks,
        int overdueTasks,
        int progress
) {
}
