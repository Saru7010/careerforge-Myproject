package com.careerforge.user.service;

import com.careerforge.user.dto.ChangePasswordRequest;
import com.careerforge.user.dto.UpdateProfileRequest;
import com.careerforge.user.dto.UserProfileResponse;

public interface UserService {
    UserProfileResponse getProfile(String email);
    UserProfileResponse updateProfile(String email, UpdateProfileRequest req);
    void changePassword(String email, ChangePasswordRequest req);
}
