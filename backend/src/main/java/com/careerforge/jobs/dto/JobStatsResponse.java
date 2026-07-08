package com.careerforge.jobs.dto;

import java.util.Map;

public record JobStatsResponse(
        long total,
        Map<String, Long> byStatus
) {}
