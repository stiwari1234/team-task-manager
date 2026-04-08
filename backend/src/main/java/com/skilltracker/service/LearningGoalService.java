package com.skilltracker.service;

import com.skilltracker.dto.GoalRequest;
import com.skilltracker.dto.GoalResponse;
import com.skilltracker.model.LearningGoal;
import com.skilltracker.model.Skill;
import com.skilltracker.repository.LearningGoalRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class LearningGoalService {

    private final LearningGoalRepository learningGoalRepository;
    private final SkillService skillService;

    public LearningGoalService(LearningGoalRepository learningGoalRepository, SkillService skillService) {
        this.learningGoalRepository = learningGoalRepository;
        this.skillService = skillService;
    }

    public List<GoalResponse> getAllGoals() {
        return learningGoalRepository.findAllByOrderByTargetDateAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public GoalResponse createGoal(GoalRequest request) {
        Skill skill = skillService.getSkillEntity(request.skillId());

        LearningGoal learningGoal = LearningGoal.builder()
                .title(request.title())
                .description(request.description())
                .targetDate(request.targetDate())
                .status(request.status())
                .skill(skill)
                .build();

        return toResponse(learningGoalRepository.save(learningGoal));
    }

    public GoalResponse toResponse(LearningGoal goal) {
        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getDescription(),
                goal.getTargetDate(),
                goal.getStatus(),
                goal.getSkill().getId(),
                goal.getSkill().getName()
        );
    }
}
