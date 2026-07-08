package com.careerforge.user.dto;

import com.careerforge.user.entity.User;

public record UserProfileResponse(
    Long id,
    String fullName,
    String email,
    String collegeName,
    String branch,
    Integer graduationYear,
    String role
) {
    public static UserProfileResponse fromEntity(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getCollegeName(),
                user.getBranch(),
                user.getGraduationYear(),
                user.getRole().name()
        );
    }
}
