package com.skilltracker.service;

import com.skilltracker.dto.SkillRequest;
import com.skilltracker.dto.SkillResponse;
import com.skilltracker.model.Skill;
import com.skilltracker.repository.SkillRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class SkillService {

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    public List<SkillResponse> getAllSkills() {
        return skillRepository.findAllByOrderByPriorityRankAscNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public SkillResponse createSkill(SkillRequest request) {
        Skill skill = Skill.builder()
                .name(request.name())
                .category(request.category())
                .proficiencyLevel(request.proficiencyLevel())
                .confidenceScore(request.confidenceScore())
                .priorityRank(request.priorityRank())
                .lastPracticedOn(request.lastPracticedOn())
                .learningNote(request.learningNote())
                .build();

        return toResponse(skillRepository.save(skill));
    }

    public Skill getSkillEntity(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Skill not found: " + id));
    }

    public SkillResponse toResponse(Skill skill) {
        return new SkillResponse(
                skill.getId(),
                skill.getName(),
                skill.getCategory(),
                skill.getProficiencyLevel(),
                skill.getConfidenceScore(),
                skill.getPriorityRank(),
                skill.getLastPracticedOn(),
                skill.getLearningNote()
        );
    }
}
