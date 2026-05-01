package com.teamtaskmanager.dto;

import com.teamtaskmanager.model.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record TaskStatusRequest(
        @NotNull TaskStatus status
) {
}
