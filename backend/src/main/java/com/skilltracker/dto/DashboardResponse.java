package com.skilltracker.dto;

import java.util.List;

public record DashboardResponse(
        int totalSkills,
        int activeGoals,
        int completedGoals,
        double averageConfidenceScore,
        List<SkillResponse> prioritySkills,
        List<GoalResponse> upcomingGoals,
        List<String> insights
) {
}
