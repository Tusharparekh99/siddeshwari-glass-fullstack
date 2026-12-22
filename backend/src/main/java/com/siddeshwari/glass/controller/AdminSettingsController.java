package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.CategoriesUpdateDto;
import com.siddeshwari.glass.dto.CompanySettingsDto;
import com.siddeshwari.glass.security.AdminAuthInterceptor;
import com.siddeshwari.glass.service.SettingsService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminSettingsController {

    private final SettingsService settingsService;

    public AdminSettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/bootstrap")
    public ResponseEntity<BootstrapResponseDto> getAdminBootstrap(HttpServletRequest req) {
        String adminId = (String) req.getAttribute(AdminAuthInterceptor.LOGGED_IN_ADMIN_ID);
        return ResponseEntity.ok(settingsService.getAdminBootstrap(adminId));
    }

    @PutMapping("/settings")
    public ResponseEntity<CompanySettingsDto> updateSettings(@Valid @RequestBody CompanySettingsDto request) {
        return ResponseEntity.ok(settingsService.updateSettings(request));
    }

    @PutMapping("/categories")
    public ResponseEntity<CategoriesUpdateDto> updateCategories(@Valid @RequestBody CategoriesUpdateDto request) {
        return ResponseEntity.ok(settingsService.updateCategories(request));
    }

    @DeleteMapping("/flush-business-data")
    public ResponseEntity<BootstrapResponseDto> flushAllBusinessData(HttpServletRequest req) {
        String adminId = (String) req.getAttribute(AdminAuthInterceptor.LOGGED_IN_ADMIN_ID);
        return ResponseEntity.ok(settingsService.flushAllBusinessData(adminId));
    }
}
