package com.teamtaskmanager.dto;

import com.teamtaskmanager.model.Role;

public record UserSummaryResponse(
        Long id,
        String fullName,
        String email,
        Role role
) {
}
