package com.teamtaskmanager.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record ProjectRequest(
        @NotBlank @Size(max = 140) String name,
        @Size(max = 1200) String description,
        LocalDate dueDate,
        List<Long> memberIds
) {
}
