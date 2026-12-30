package com.clarus.dto;

import com.clarus.model.Decision;
import com.clarus.model.DecisionStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record DecisionResponse(
        Long id,
        String title,
        String description,
        String category,
        String optionsConsidered,
        String chosenOption,
        String rationale,
        String expectedOutcome,
        Integer confidenceLevel,
        LocalDate decisionDate,
        LocalDate reviewDate,
        DecisionStatus status,
        String actualOutcome,
        String lessonsLearned,
        Integer outcomeRating,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static DecisionResponse from(Decision d) {
        return new DecisionResponse(
                d.getId(), d.getTitle(), d.getDescription(), d.getCategory(),
                d.getOptionsConsidered(), d.getChosenOption(), d.getRationale(),
                d.getExpectedOutcome(), d.getConfidenceLevel(), d.getDecisionDate(),
                d.getReviewDate(), d.getStatus(), d.getActualOutcome(),
                d.getLessonsLearned(), d.getOutcomeRating(),
                d.getCreatedAt(), d.getUpdatedAt());
    }
}
