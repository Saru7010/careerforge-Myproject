package com.careerforge.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UpdateProfileRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        String collegeName,
        String branch,
        Integer graduationYear
) {}
