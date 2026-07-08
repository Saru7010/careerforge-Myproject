package com.careerforge.aicoach.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CoachRequest(
        @NotNull AdviceType type,
        @NotBlank String prompt
) {
    public enum AdviceType {
        RESUME_ADVICE,
        INTERVIEW_QUESTIONS,
        CAREER_GUIDANCE,
        GENERAL
    }
}
