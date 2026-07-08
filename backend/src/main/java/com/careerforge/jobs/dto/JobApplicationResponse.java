package com.careerforge.jobs.dto;

import com.careerforge.jobs.model.JobApplication;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record JobApplicationResponse(
        Long id,
        String companyName,
        String roleTitle,
        JobApplication.Status status,
        LocalDate appliedOn,
        String notes,
        LocalDate nextStepDate,
        String url,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static JobApplicationResponse fromEntity(JobApplication j) {
        return new JobApplicationResponse(
                j.getId(), j.getCompanyName(), j.getRoleTitle(),
                j.getStatus(), j.getAppliedOn(), j.getNotes(),
                j.getNextStepDate(), j.getUrl(), j.getCreatedAt(), j.getUpdatedAt()
        );
    }
}
