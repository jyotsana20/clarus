package com.clarus.dto;

import com.clarus.model.DecisionStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record DecisionRequest(
        @NotBlank(message = "title is required")
        @Size(max = 150, message = "title must be at most 150 characters")
        String title,

        @Size(max = 2000, message = "description must be at most 2000 characters")
        String description,

        @Size(max = 50, message = "category must be at most 50 characters")
        String category,

        @Size(max = 2000, message = "optionsConsidered must be at most 2000 characters")
        String optionsConsidered,

        @Size(max = 500, message = "chosenOption must be at most 500 characters")
        String chosenOption,

        @Size(max = 2000, message = "rationale must be at most 2000 characters")
        String rationale,

        @Size(max = 2000, message = "expectedOutcome must be at most 2000 characters")
        String expectedOutcome,

        @Min(value = 1, message = "confidenceLevel must be between 1 and 10")
        @Max(value = 10, message = "confidenceLevel must be between 1 and 10")
        Integer confidenceLevel,

        LocalDate decisionDate,

        LocalDate reviewDate,

        DecisionStatus status
) {
}
