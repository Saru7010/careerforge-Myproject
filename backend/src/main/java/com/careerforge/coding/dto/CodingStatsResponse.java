package com.careerforge.coding.dto;

import java.util.List;
import java.util.Map;

public record CodingStatsResponse(
        long totalSolved,
        long solvedToday,
        long solvedThisWeek,
        Map<String, Long> byDifficulty,
        List<DailyCount> last7Days
) {
    public record DailyCount(String date, long count) {}
}
