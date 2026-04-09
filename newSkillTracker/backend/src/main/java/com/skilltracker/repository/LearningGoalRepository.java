package com.skilltracker.repository;

import com.skilltracker.model.AppUser;
import com.skilltracker.model.LearningGoal;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LearningGoalRepository extends JpaRepository<LearningGoal, Long> {

    @EntityGraph(attributePaths = "skill")
    List<LearningGoal> findByUserOrderByTargetDateAsc(AppUser user);
}
