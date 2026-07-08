package com.careerforge.coding.dto;

import com.careerforge.coding.model.CodingLog;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record CodingLogResponse(
        Long id,
        String title,
        String platform,
        CodingLog.Difficulty difficulty,
        String url,
        String notes,
        LocalDate solvedAt,
        LocalDateTime createdAt
) {
    public static CodingLogResponse fromEntity(CodingLog log) {
        return new CodingLogResponse(
                log.getId(), log.getTitle(), log.getPlatform(),
                log.getDifficulty(), log.getUrl(), log.getNotes(),
                log.getSolvedAt(), log.getCreatedAt()
        );
    }
}
