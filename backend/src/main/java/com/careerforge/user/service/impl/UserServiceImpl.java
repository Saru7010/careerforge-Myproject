package com.careerforge.user.service.impl;

import com.careerforge.common.exception.ResourceNotFoundException;
import com.careerforge.user.dto.ChangePasswordRequest;
import com.careerforge.user.dto.UpdateProfileRequest;
import com.careerforge.user.dto.UserProfileResponse;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import com.careerforge.user.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserProfileResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return UserProfileResponse.fromEntity(user);
    }

    @Override
    public UserProfileResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFullName(req.fullName());
        user.setCollegeName(req.collegeName());
        user.setBranch(req.branch());
        user.setGraduationYear(req.graduationYear());
        // Email change: in production, trigger re-verification; here we allow it directly
        if (!user.getEmail().equals(req.email())) {
            user.setEmail(req.email());
        }
        return UserProfileResponse.fromEntity(userRepository.save(user));
    }

    @Override
    public void changePassword(String email, ChangePasswordRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }
}
