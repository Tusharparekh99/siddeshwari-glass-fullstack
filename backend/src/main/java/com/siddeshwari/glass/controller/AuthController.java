package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.*;
import com.siddeshwari.glass.security.AdminAuthInterceptor;
import com.siddeshwari.glass.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/auth/login")
    public ResponseEntity<LoginResponseDto> login(@Valid @RequestBody LoginRequestDto request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/auth/verify")
    public ResponseEntity<Map<String, Boolean>> verify(@RequestHeader(value = "Authorization", required = false) String header) {
        boolean valid = authService.isTokenValid(header);
        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("authenticated", false));
        }
        return ResponseEntity.ok(Map.of("authenticated", true));
    }

    @PostMapping("/auth/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDto request) {
        return ResponseEntity.ok(authService.requestPasswordReset(request));
    }

    @PostMapping("/auth/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequestDto request) {
        return ResponseEntity.ok(authService.resetPassword(request));
    }

    @GetMapping("/admin/account/me")
    public ResponseEntity<AdminProfileDto> getMyProfile(HttpServletRequest req) {
        String adminId = (String) req.getAttribute(AdminAuthInterceptor.LOGGED_IN_ADMIN_ID);
        return ResponseEntity.ok(authService.getAdminProfile(adminId));
    }

    @PutMapping("/admin/account/credentials")
    public ResponseEntity<AdminProfileDto> updateOwnCredentials(
            HttpServletRequest req,
            @Valid @RequestBody UpdateAdminCredentialsDto request
    ) {
        String adminId = (String) req.getAttribute(AdminAuthInterceptor.LOGGED_IN_ADMIN_ID);
        return ResponseEntity.ok(authService.updateOwnCredentials(adminId, request));
    }
}
