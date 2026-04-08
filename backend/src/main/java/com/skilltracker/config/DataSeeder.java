package com.skilltracker.config;

import com.skilltracker.model.GoalStatus;
import com.skilltracker.model.LearningGoal;
import com.skilltracker.model.ProficiencyLevel;
import com.skilltracker.model.Skill;
import com.skilltracker.repository.LearningGoalRepository;
import com.skilltracker.repository.SkillRepository;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner loadSeedData(SkillRepository skillRepository, LearningGoalRepository learningGoalRepository) {
        return args -> {
            if (skillRepository.count() > 0) {
                return;
            }

            Skill springBoot = skillRepository.save(Skill.builder()
                    .name("Spring Boot")
                    .category("Backend")
                    .proficiencyLevel(ProficiencyLevel.ADVANCED)
                    .confidenceScore(82)
                    .priorityRank(1)
                    .lastPracticedOn(LocalDate.now().minusDays(2))
                    .learningNote("Strong on APIs, now focusing on security and testing.")
                    .build());

            Skill react = skillRepository.save(Skill.builder()
                    .name("React.js")
                    .category("Frontend")
                    .proficiencyLevel(ProficiencyLevel.INTERMEDIATE)
                    .confidenceScore(74)
                    .priorityRank(2)
                    .lastPracticedOn(LocalDate.now().minusDays(1))
                    .learningNote("Comfortable with components and hooks, improving architecture choices.")
                    .build());

            Skill docker = skillRepository.save(Skill.builder()
                    .name("Docker")
                    .category("DevOps")
                    .proficiencyLevel(ProficiencyLevel.BEGINNER)
                    .confidenceScore(58)
                    .priorityRank(3)
                    .lastPracticedOn(LocalDate.now().minusDays(8))
                    .learningNote("Needs more real deployment practice.")
                    .build());

            learningGoalRepository.save(LearningGoal.builder()
                    .title("Build secure login flow")
                    .description("Add JWT authentication and role-based route protection.")
                    .targetDate(LocalDate.now().plusWeeks(2))
                    .status(GoalStatus.IN_PROGRESS)
                    .skill(springBoot)
                    .build());

            learningGoalRepository.save(LearningGoal.builder()
                    .title("Create analytics dashboard widgets")
                    .description("Design visually strong frontend cards for progress and focus areas.")
                    .targetDate(LocalDate.now().plusWeeks(1))
                    .status(GoalStatus.PLANNED)
                    .skill(react)
                    .build());

            learningGoalRepository.save(LearningGoal.builder()
                    .title("Containerize the full stack app")
                    .description("Prepare Docker setup for backend, frontend, and database.")
                    .targetDate(LocalDate.now().plusWeeks(3))
                    .status(GoalStatus.PLANNED)
                    .skill(docker)
                    .build());
        };
    }
}
