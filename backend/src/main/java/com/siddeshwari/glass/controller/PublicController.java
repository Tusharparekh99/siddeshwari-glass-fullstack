package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.model.Product;
import com.siddeshwari.glass.model.Project;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.repository.ProjectRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final EnquiryRepository enquiryRepo;

    public PublicController(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            EnquiryRepository enquiryRepo
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.enquiryRepo = enquiryRepo;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "service", "siddeshwari-glass-backend");
    }

    @GetMapping("/public/bootstrap")
    public Map<String, Object> getPublicBootstrap() {
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        List<Product> activeProducts = productRepo.findByStatus("Active");
        List<Project> publishedProjects = projectRepo.findByPublishedTrueOrderByDisplayOrderAsc()
                .stream()
                .map(Project::toPublicProjection)
                .toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("settings", settings.toPublicView());
        res.put("productCategories", settings.getProductCategories());
        res.put("projectCategories", settings.getProjectCategories());
        res.put("products", activeProducts);
        res.put("projects", publishedProjects);
        return res;
    }

    @PostMapping("/public/enquiries")
    public ResponseEntity<?> submitEnquiry(@RequestBody Enquiry req) {
        if (req.getName() == null || req.getName().isBlank()
                || req.getMobile() == null || req.getMobile().isBlank()
                || req.getMessage() == null || req.getMessage().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Name, mobile number, and message are required."));
        }
        Enquiry e = new Enquiry();
        e.setId("ENQ-" + System.currentTimeMillis());
        e.setName(req.getName().trim());
        e.setMobile(req.getMobile().trim());
        e.setEmail(req.getEmail() != null ? req.getEmail().trim() : "");
        e.setSubject(req.getSubject() != null ? req.getSubject().trim() : "");
        e.setMessage(req.getMessage().trim());
        e.setDate(LocalDate.now().toString());
        enquiryRepo.save(e);
        return ResponseEntity.ok(e);
    }
}
