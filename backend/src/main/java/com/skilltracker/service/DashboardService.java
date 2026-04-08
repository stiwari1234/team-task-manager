package com.skilltracker.service;

import com.skilltracker.dto.AssessmentAttemptResponse;
import com.skilltracker.dto.DashboardResponse;
import com.skilltracker.dto.GoalResponse;
import com.skilltracker.dto.SkillResponse;
import com.skilltracker.dto.TrainingResourceResponse;
import com.skilltracker.model.GoalStatus;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final SkillService skillService;
    private final LearningGoalService goalService;
    private final AssessmentService assessmentService;
    private final TrainingService trainingService;
    private final UserContextService userContextService;

    public DashboardService(
            SkillService skillService,
            LearningGoalService goalService,
            AssessmentService assessmentService,
            TrainingService trainingService,
            UserContextService userContextService
    ) {
        this.skillService = skillService;
        this.goalService = goalService;
        this.assessmentService = assessmentService;
        this.trainingService = trainingService;
        this.userContextService = userContextService;
    }

    public DashboardResponse getDashboard() {
        List<SkillResponse> skills = skillService.getMySkills();
        List<GoalResponse> goals = goalService.getMyGoals();
        List<AssessmentAttemptResponse> attempts = assessmentService.getRecentAttempts();
        List<TrainingResourceResponse> training = trainingService.getMyTrainingResources();

        return new DashboardResponse(
                userContextService.getCurrentUser().getFullName(),
                skills.size(),
                (int) goals.stream().filter(goal -> goal.status() != GoalStatus.COMPLETED).count(),
                attempts.size(),
                skills.stream().mapToInt(SkillResponse::confidenceScore).average().orElse(0),
                skills.stream().limit(4).toList(),
                goals.stream().limit(4).toList(),
                attempts,
                training.stream().limit(4).toList(),
                buildInsights(skills, goals, attempts)
        );
    }

    private List<String> buildInsights(
            List<SkillResponse> skills,
            List<GoalResponse> goals,
            List<AssessmentAttemptResponse> attempts
    ) {
        List<String> insights = new ArrayList<>();

        skills.stream()
                .filter(skill -> skill.confidenceScore() < skill.targetScore())
                .findFirst()
                .ifPresent(skill -> insights.add(
                        skill.name() + " is below its target score. Prioritize one assessment and one training session this week."
                ));

        goals.stream()
                .filter(goal -> goal.status() == GoalStatus.IN_PROGRESS)
                .findFirst()
                .ifPresent(goal -> insights.add("Active momentum is on " + goal.skillName() + " via \"" + goal.title() + "\"."));

        attempts.stream()
                .findFirst()
                .ifPresent(attempt -> insights.add("Most recent assessment: " + attempt.score() + "/" + attempt.totalQuestions()
                        + " in " + attempt.skillName() + "."));

        if (insights.isEmpty()) {
            insights.add("Start by adding one skill and one goal, then take an assessment to generate recommendations.");
        }

        return insights;
    }
}
