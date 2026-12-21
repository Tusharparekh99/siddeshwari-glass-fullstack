package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.*;

import java.util.Map;

public interface AuthService {
    LoginResponseDto login(LoginRequestDto request);
    boolean isTokenValid(String authorizationHeader);
    Map<String, Object> requestPasswordReset(ForgotPasswordRequestDto request);
    Map<String, String> resetPassword(ResetPasswordRequestDto request);
    AdminProfileDto getAdminProfile(String adminId);
    AdminProfileDto updateOwnCredentials(String adminId, UpdateAdminCredentialsDto request);
}
