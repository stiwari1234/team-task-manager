package com.skilltracker.service;

import com.skilltracker.dto.DashboardResponse;
import com.skilltracker.dto.GoalResponse;
import com.skilltracker.dto.SkillResponse;
import com.skilltracker.model.GoalStatus;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final SkillService skillService;
    private final LearningGoalService learningGoalService;

    public DashboardService(SkillService skillService, LearningGoalService learningGoalService) {
        this.skillService = skillService;
        this.learningGoalService = learningGoalService;
    }

    public DashboardResponse getDashboard() {
        List<SkillResponse> skills = skillService.getAllSkills();
        List<GoalResponse> goals = learningGoalService.getAllGoals();

        int activeGoals = (int) goals.stream()
                .filter(goal -> goal.status() == GoalStatus.IN_PROGRESS || goal.status() == GoalStatus.PLANNED)
                .count();

        int completedGoals = (int) goals.stream()
                .filter(goal -> goal.status() == GoalStatus.COMPLETED)
                .count();

        double averageConfidence = skills.stream()
                .mapToInt(SkillResponse::confidenceScore)
                .average()
                .orElse(0.0);

        List<SkillResponse> prioritySkills = skills.stream()
                .limit(4)
                .toList();

        List<GoalResponse> upcomingGoals = goals.stream()
                .limit(4)
                .toList();

        return new DashboardResponse(
                skills.size(),
                activeGoals,
                completedGoals,
                averageConfidence,
                prioritySkills,
                upcomingGoals,
                buildInsights(skills, goals)
        );
    }

    private List<String> buildInsights(List<SkillResponse> skills, List<GoalResponse> goals) {
        List<String> insights = new ArrayList<>();

        skills.stream()
                .filter(skill -> skill.confidenceScore() < 70)
                .findFirst()
                .ifPresent(skill -> insights.add("Focus on " + skill.name() + " next. Confidence is still below 70%."));

        goals.stream()
                .filter(goal -> goal.status() == GoalStatus.IN_PROGRESS)
                .findFirst()
                .ifPresent(goal -> insights.add("Current momentum is strongest in " + goal.skillName() + " through goal: " + goal.title() + "."));

        if (insights.isEmpty()) {
            insights.add("You have a balanced growth plan. Add more stretch goals to make the dashboard more actionable.");
        }

        return insights;
    }
}
