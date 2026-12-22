package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.EnquiryDto;
import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.repository.ProjectRepository;
import com.siddeshwari.glass.service.EmailService;
import com.siddeshwari.glass.service.PublicPortalService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.concurrent.CompletableFuture;

@Service
public class PublicPortalServiceImpl implements PublicPortalService {

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final EnquiryRepository enquiryRepo;
    private final EmailService emailService;

    public PublicPortalServiceImpl(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            EnquiryRepository enquiryRepo,
            EmailService emailService
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.enquiryRepo = enquiryRepo;
        this.emailService = emailService;
    }

    @Override
    public BootstrapResponseDto getPublicBootstrap() {
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        BootstrapResponseDto res = new BootstrapResponseDto();
        res.setSettings(DtoMapper.toSettingsDto(settings));
        res.setProductCategories(settings.getProductCategories());
        res.setProjectCategories(settings.getProjectCategories());
        res.setProducts(productRepo.findByStatus("Active").stream().map(DtoMapper::toProductDto).toList());
        res.setProjects(projectRepo.findByPublishedTrueOrderByDisplayOrderAsc().stream()
                .map(p -> DtoMapper.toProjectDto(p, false))
                .toList());
        return res;
    }

    @Override
    public EnquiryDto submitEnquiry(EnquiryDto request) {
        Enquiry e = new Enquiry();
        e.setId("ENQ-" + System.currentTimeMillis());
        e.setName(request.getName().trim());
        e.setMobile(request.getMobile().trim());
        e.setEmail(request.getEmail() != null ? request.getEmail().trim() : "");
        e.setSubject(request.getSubject() != null ? request.getSubject().trim() : "");
        e.setMessage(request.getMessage().trim());
        e.setDate(LocalDate.now().toString());
        Enquiry saved = enquiryRepo.save(e);
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElse(null);
        CompletableFuture.runAsync(() -> emailService.sendEnquiryNotification(settings, saved));
        return DtoMapper.toEnquiryDto(saved);
    }
}
