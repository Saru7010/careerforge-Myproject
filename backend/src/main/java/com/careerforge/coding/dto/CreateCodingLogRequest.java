package com.careerforge.coding.dto;

import com.careerforge.coding.model.CodingLog;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateCodingLogRequest(
        @NotBlank String title,
        String platform,
        @NotNull CodingLog.Difficulty difficulty,
        String url,
        String notes,
        @NotNull LocalDate solvedAt
) {}
