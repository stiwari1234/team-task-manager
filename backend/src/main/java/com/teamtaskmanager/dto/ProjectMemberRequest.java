package com.teamtaskmanager.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

public record ProjectMemberRequest(
        @NotNull List<Long> memberIds
) {
}
