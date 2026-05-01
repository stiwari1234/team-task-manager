package com.teamtaskmanager.dto;

import com.teamtaskmanager.model.Role;
import java.util.List;

public record DashboardResponse(
        String userName,
        Role role,
        DashboardSummaryResponse summary,
        List<ProjectResponse> projectProgress,
        List<TaskResponse> upcomingTasks,
        List<TaskResponse> overdueTasks,
        List<String> insights
) {
}
