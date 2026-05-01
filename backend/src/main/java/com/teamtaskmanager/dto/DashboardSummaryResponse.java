package com.teamtaskmanager.dto;

public record DashboardSummaryResponse(
        int totalProjects,
        int totalTasks,
        int assignedToMe,
        int todoTasks,
        int inProgressTasks,
        int reviewTasks,
        int completedTasks,
        int overdueTasks,
        int dueSoonTasks,
        int completionRate
) {
}
