package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.CategoriesUpdateDto;
import com.siddeshwari.glass.dto.CompanySettingsDto;

public interface SettingsService {
    BootstrapResponseDto getAdminBootstrap(String adminId);
    CompanySettingsDto updateSettings(CompanySettingsDto request);
    CategoriesUpdateDto updateCategories(CategoriesUpdateDto request);
    BootstrapResponseDto flushAllBusinessData(String adminId);
}
