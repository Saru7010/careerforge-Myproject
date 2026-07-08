package com.careerforge.resume.dto;

import com.careerforge.resume.model.ResumeAnalysis;
import java.time.LocalDateTime;
import java.util.List;

public record ResumeAnalysisResponse(
        Long id,
        String originalFileName,
        Integer atsScore,
        List<String> suggestions,
        String parsedTextSnippet,
        LocalDateTime uploadedAt
) {
    public static ResumeAnalysisResponse fromEntity(ResumeAnalysis entity, List<String> suggestions) {
        String snippet = entity.getParsedText() != null
                ? entity.getParsedText().substring(0, Math.min(500, entity.getParsedText().length()))
                : "";
        return new ResumeAnalysisResponse(
                entity.getId(),
                entity.getOriginalFileName(),
                entity.getAtsScore(),
                suggestions,
                snippet,
                entity.getUploadedAt()
        );
    }
}
