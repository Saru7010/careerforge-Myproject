package com.careerforge.auth.dto;

import com.careerforge.user.dto.UserProfileResponse;

public record AuthResponse(
    String accessToken,
    String tokenType,      // "Bearer"
    long expiresInMs,
    UserProfileResponse user
) {}
