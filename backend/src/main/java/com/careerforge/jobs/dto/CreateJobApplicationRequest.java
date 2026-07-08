package com.careerforge.jobs.dto;

import com.careerforge.jobs.model.JobApplication;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateJobApplicationRequest(
        @NotBlank String companyName,
        String roleTitle,
        @NotNull JobApplication.Status status,
        LocalDate appliedOn,
        String notes,
        LocalDate nextStepDate,
        String url
) {}
