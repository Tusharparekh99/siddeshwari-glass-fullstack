package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.*;
import com.siddeshwari.glass.exception.BadRequestException;
import com.siddeshwari.glass.exception.DuplicateResourceException;
import com.siddeshwari.glass.exception.ResourceNotFoundException;
import com.siddeshwari.glass.exception.UnauthorizedException;
import com.siddeshwari.glass.model.AdminUser;
import com.siddeshwari.glass.model.PasswordResetToken;
import com.siddeshwari.glass.repository.AdminUserRepository;
import com.siddeshwari.glass.repository.PasswordResetTokenRepository;
import com.siddeshwari.glass.security.TokenService;
import com.siddeshwari.glass.service.AuthService;
import com.siddeshwari.glass.service.EmailService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    private final AdminUserRepository adminRepo;
    private final PasswordResetTokenRepository tokenRepo;
    private final TokenService tokenService;
    private final EmailService emailService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthServiceImpl(
            AdminUserRepository adminRepo,
            PasswordResetTokenRepository tokenRepo,
            TokenService tokenService,
            EmailService emailService
    ) {
        this.adminRepo = adminRepo;
        this.tokenRepo = tokenRepo;
        this.tokenService = tokenService;
        this.emailService = emailService;
    }

    @Override
    public LoginResponseDto login(LoginRequestDto request) {
        AdminUser admin = findAdminByIdentifier(request.getIdentifier())
                .orElseThrow(() -> new UnauthorizedException("Invalid Mobile No / Email or Password. Only authorized Admin can sign in."));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new UnauthorizedException("Invalid Mobile No / Email or Password. Only authorized Admin can sign in.");
        }

        String token = tokenService.issueToken(admin.getId(), admin.getEmail());
        return new LoginResponseDto(token, DtoMapper.toAdminProfileDto(admin));
    }

    @Override
    public boolean isTokenValid(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return false;
        }
        String adminId = tokenService.extractAdminId(authorizationHeader.substring(7).trim());
        return adminId != null && adminRepo.existsById(adminId);
    }

    @Override
    public Map<String, Object> requestPasswordReset(ForgotPasswordRequestDto request) {
        AdminUser admin = findAdminByIdentifier(request.getIdentifier())
                .orElseThrow(() -> new ResourceNotFoundException("No Admin account found for that Mobile No or Email."));

        // Invalidate existing active OTPs for this admin only
        List<PasswordResetToken> previous = tokenRepo.findByAdminIdAndUsedFalse(admin.getId());
        for (PasswordResetToken old : previous) {
            old.setUsed(true);
        }
        if (!previous.isEmpty()) {
            tokenRepo.saveAll(previous);
        }

        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        PasswordResetToken reset = new PasswordResetToken();
        reset.setId("RST-" + System.currentTimeMillis());
        reset.setAdminId(admin.getId());
        reset.setOtpHash(passwordEncoder.encode(otp));
        reset.setExpiresAtMillis(Instant.now().toEpochMilli() + 10 * 60_000L);
        reset.setUsed(false);
        reset.setCreatedAt(Instant.now().toString());
        tokenRepo.save(reset);

        boolean emailed = emailService.sendPasswordResetOtp(admin.getEmail(), admin.getName(), otp);
        String masked = maskEmail(admin.getEmail());
        String msg = emailed
                ? "6-digit OTP sent to " + masked + ". Valid for 10 minutes."
                : "OTP generated for " + masked + ". Check server logs or configure MAIL_USERNAME/MAIL_PASSWORD for email delivery.";

        return Map.of(
                "emailSent", emailed,
                "maskedEmail", masked,
                "message", msg
        );
    }

    @Override
    public Map<String, String> resetPassword(ResetPasswordRequestDto request) {
        AdminUser admin = findAdminByIdentifier(request.getIdentifier())
                .orElseThrow(() -> new ResourceNotFoundException("No Admin account found for that Mobile No or Email."));

        long now = Instant.now().toEpochMilli();
        List<PasswordResetToken> activeTokens = tokenRepo.findByAdminIdAndUsedFalse(admin.getId());
        PasswordResetToken matched = activeTokens.stream()
                .filter(t -> t.getExpiresAtMillis() >= now && passwordEncoder.matches(request.getOtp().trim(), t.getOtpHash()))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP code for this Admin account."));

        matched.setUsed(true);
        tokenRepo.save(matched);

        admin.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        admin.setUpdatedAt(Instant.now().toString());
        adminRepo.save(admin);

        return Map.of("message", "Password updated successfully for " + admin.getEmail() + ". You can now sign in.");
    }

    @Override
    public AdminProfileDto getAdminProfile(String adminId) {
        AdminUser admin = adminRepo.findById(adminId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated Admin account not found."));
        return DtoMapper.toAdminProfileDto(admin);
    }

    @Override
    public AdminProfileDto updateOwnCredentials(String adminId, UpdateAdminCredentialsDto request) {
        AdminUser self = adminRepo.findById(adminId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated Admin account not found."));

        String cleanMobile = request.getMobile().trim();
        String cleanEmail = request.getEmail().trim().toLowerCase();

        Optional<AdminUser> otherByMobile = adminRepo.findByMobile(cleanMobile);
        if (otherByMobile.isPresent() && !otherByMobile.get().getId().equals(self.getId())) {
            throw new DuplicateResourceException("That mobile number belongs to another Admin account.");
        }

        Optional<AdminUser> otherByEmail = adminRepo.findByEmailIgnoreCase(cleanEmail);
        if (otherByEmail.isPresent() && !otherByEmail.get().getId().equals(self.getId())) {
            throw new DuplicateResourceException("That email address belongs to another Admin account.");
        }

        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6) {
                throw new BadRequestException("New password must be at least 6 characters.");
            }
            if (request.getCurrentPassword() == null || !passwordEncoder.matches(request.getCurrentPassword(), self.getPasswordHash())) {
                throw new UnauthorizedException("Current password is incorrect.");
            }
            self.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        }

        if (request.getName() != null && !request.getName().isBlank()) {
            self.setName(request.getName().trim());
        }
        self.setMobile(cleanMobile);
        self.setEmail(cleanEmail);
        self.setUpdatedAt(Instant.now().toString());
        adminRepo.save(self);

        return DtoMapper.toAdminProfileDto(self);
    }

    private Optional<AdminUser> findAdminByIdentifier(String rawIdentifier) {
        if (rawIdentifier == null || rawIdentifier.isBlank()) return Optional.empty();
        String trimmed = rawIdentifier.trim();
        if (trimmed.contains("@")) {
            return adminRepo.findByEmailIgnoreCase(trimmed);
        }
        String digits = trimmed.replaceAll("\\D", "");
        if (!digits.isEmpty()) {
            Optional<AdminUser> byDigits = adminRepo.findByMobile(digits);
            if (byDigits.isPresent()) return byDigits;
            if (digits.length() > 10) {
                Optional<AdminUser> byLast10 = adminRepo.findByMobile(digits.substring(digits.length() - 10));
                if (byLast10.isPresent()) return byLast10;
            }
        }
        return adminRepo.findByMobile(trimmed);
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "***";
        String[] parts = email.split("@", 2);
        String local = parts[0];
        String visible = local.length() <= 2 ? local.substring(0, 1) : local.substring(0, 2);
        return visible + "***@" + parts[1];
    }
}
