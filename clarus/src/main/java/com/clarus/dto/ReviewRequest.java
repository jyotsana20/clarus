package com.clarus.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReviewRequest(
        @NotBlank(message = "actualOutcome is required")
        @Size(max = 2000, message = "actualOutcome must be at most 2000 characters")
        String actualOutcome,

        @Size(max = 2000, message = "lessonsLearned must be at most 2000 characters")
        String lessonsLearned,

        @NotNull(message = "outcomeRating is required")
        @Min(value = 1, message = "outcomeRating must be between 1 and 5")
        @Max(value = 5, message = "outcomeRating must be between 1 and 5")
        Integer outcomeRating
) {
}
