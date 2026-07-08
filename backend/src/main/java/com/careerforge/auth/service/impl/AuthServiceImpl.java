package com.careerforge.auth.service.impl;

import com.careerforge.auth.dto.AuthResponse;
import com.careerforge.auth.dto.LoginRequest;
import com.careerforge.auth.dto.RegisterRequest;
import com.careerforge.auth.entity.RefreshToken;
import com.careerforge.auth.jwt.JwtTokenProvider;
import com.careerforge.auth.repository.RefreshTokenRepository;
import com.careerforge.auth.service.AuthService;
import com.careerforge.common.exception.ApiException;
import com.careerforge.common.exception.ResourceNotFoundException;
import com.careerforge.user.dto.UserProfileResponse;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    @Value("${app.jwt.access-token-expiry-ms}")
    private long accessTokenExpiryMs;

    @Value("${app.jwt.refresh-token-expiry-ms}")
    private long refreshTokenExpiryMs;

    public AuthServiceImpl(UserRepository userRepository,
                           RefreshTokenRepository refreshTokenRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider,
                           AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authenticationManager = authenticationManager;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ApiException("Email is already registered", HttpStatus.BAD_REQUEST);
        }
        User user = new User();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setCollegeName(request.collegeName());
        user.setBranch(request.branch());
        user.setGraduationYear(request.graduationYear());
        user.setRole(User.Role.STUDENT);

        User savedUser = userRepository.save(user);
        String accessToken = jwtTokenProvider.generateToken(savedUser.getEmail());
        String rawRefreshToken = createRefreshToken(savedUser);
        setRefreshTokenCookie(response, rawRefreshToken, refreshTokenExpiryMs);

        return new AuthResponse(accessToken, "Bearer", accessTokenExpiryMs, UserProfileResponse.fromEntity(savedUser));
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Invalid email or password");
        }
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String accessToken = jwtTokenProvider.generateToken(user.getEmail());
        String rawRefreshToken = createRefreshToken(user);
        setRefreshTokenCookie(response, rawRefreshToken, refreshTokenExpiryMs);
        return new AuthResponse(accessToken, "Bearer", accessTokenExpiryMs, UserProfileResponse.fromEntity(user));
    }

    @Override
    @Transactional
    public AuthResponse refresh(String rawRefreshToken, HttpServletResponse response) {
        String tokenHash = hashToken(rawRefreshToken);
        RefreshToken refreshToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ApiException("Invalid refresh token", HttpStatus.UNAUTHORIZED));
        if (refreshToken.isRevoked()) {
            throw new ApiException("Refresh token has been revoked", HttpStatus.UNAUTHORIZED);
        }
        if (refreshToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException("Refresh token has expired", HttpStatus.UNAUTHORIZED);
        }
        User user = refreshToken.getUser();
        String accessToken = jwtTokenProvider.generateToken(user.getEmail());
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
        String newRawRefreshToken = createRefreshToken(user);
        setRefreshTokenCookie(response, newRawRefreshToken, refreshTokenExpiryMs);
        return new AuthResponse(accessToken, "Bearer", accessTokenExpiryMs, UserProfileResponse.fromEntity(user));
    }

    @Override
    @Transactional
    public void logout(String rawRefreshToken, HttpServletResponse response) {
        if (rawRefreshToken != null) {
            String tokenHash = hashToken(rawRefreshToken);
            refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
                token.setRevoked(true);
                refreshTokenRepository.save(token);
            });
        }
        setRefreshTokenCookie(response, "", 0);
    }

    @Override
    public UserProfileResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserProfileResponse.fromEntity(user);
    }

    private String createRefreshToken(User user) {
        String rawToken = UUID.randomUUID().toString();
        String tokenHash = hashToken(rawToken);
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(tokenHash);
        refreshToken.setExpiresAt(LocalDateTime.now().plusNanos(refreshTokenExpiryMs * 1_000_000));
        refreshTokenRepository.save(refreshToken);
        return rawToken;
    }

    private void setRefreshTokenCookie(HttpServletResponse response, String token, long durationMs) {
        ResponseCookie cookie = ResponseCookie.from("refreshToken", token)
                .httpOnly(true)
                .secure(false)
                .path("/api/v1")
                .maxAge(durationMs / 1000)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Could not hash token", e);
        }
    }
}
