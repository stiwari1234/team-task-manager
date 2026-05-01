package com.teamtaskmanager.dto;

public record AuthResponse(
        String token,
        UserProfileResponse user
) {
}
