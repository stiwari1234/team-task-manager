package com.skilltracker.dto;

import com.skilltracker.model.GoalStatus;
import java.time.LocalDate;

public record GoalResponse(
        Long id,
        String title,
        String description,
        LocalDate targetDate,
        GoalStatus status,
        Long skillId,
        String skillName
) {
}
