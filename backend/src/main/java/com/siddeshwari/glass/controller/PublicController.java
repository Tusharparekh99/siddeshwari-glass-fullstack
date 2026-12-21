package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.EnquiryDto;
import com.siddeshwari.glass.service.PublicPortalService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final PublicPortalService publicPortalService;

    public PublicController(PublicPortalService publicPortalService) {
        this.publicPortalService = publicPortalService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "service", "siddeshwari-glass-backend");
    }

    @GetMapping("/public/bootstrap")
    public ResponseEntity<BootstrapResponseDto> getPublicBootstrap() {
        return ResponseEntity.ok(publicPortalService.getPublicBootstrap());
    }

    @PostMapping("/public/enquiries")
    public ResponseEntity<EnquiryDto> submitEnquiry(@Valid @RequestBody EnquiryDto request) {
        return ResponseEntity.ok(publicPortalService.submitEnquiry(request));
    }
}
