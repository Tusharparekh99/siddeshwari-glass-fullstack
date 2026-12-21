package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.security.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CompanySettingsRepository settingsRepo;
    private final TokenService tokenService;

    public AuthController(CompanySettingsRepository settingsRepo, TokenService tokenService) {
        this.settingsRepo = settingsRepo;
        this.tokenService = tokenService;
    }

    public static class LoginRequest {
        private String identifier;
        private String password;

        public String getIdentifier() { return identifier; }
        public void setIdentifier(String identifier) { this.identifier = identifier; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req == null || req.getIdentifier() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Identifier and password are required."));
        }

        CompanySettings settings = settingsRepo.findById("DEFAULT").orElse(null);
        CompanySettings.AdminCredentials creds = settings != null ? settings.getAdminCredentials() : null;

        String rawId = req.getIdentifier().trim();
        String normMobile = rawId.replaceAll("\\D", "");
        String expectedMobile = creds != null && creds.getMobile() != null ? creds.getMobile().replaceAll("\\D", "") : "";
        String expectedEmail = creds != null && creds.getEmail() != null ? creds.getEmail().trim().toLowerCase() : "";
        String expectedPwd = creds != null && creds.getPassword() != null ? creds.getPassword() : "";

        boolean idMatches = (!normMobile.isEmpty() && normMobile.equals(expectedMobile))
                || rawId.toLowerCase().equals(expectedEmail);
        boolean pwdMatches = req.getPassword().equals(expectedPwd);

        if (!idMatches || !pwdMatches) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid Mobile No / Email or Password. Only authorized Admin can sign in."));
        }

        String token = tokenService.issueToken(expectedEmail);
        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", expectedEmail,
                "mobile", expectedMobile,
                "role", settings.getCurrentRole() != null ? settings.getCurrentRole() : "owner"
        ));
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verify(@RequestHeader(value = "Authorization", required = false) String header) {
        if (header != null && header.startsWith("Bearer ") && tokenService.validateToken(header.substring(7).trim())) {
            return ResponseEntity.ok(Map.of("authenticated", true));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("authenticated", false));
    }
}
