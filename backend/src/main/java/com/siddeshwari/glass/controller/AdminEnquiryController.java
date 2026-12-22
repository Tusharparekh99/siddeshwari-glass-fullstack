package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.service.CrmService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/enquiries")
public class AdminEnquiryController {

    private final CrmService crmService;

    public AdminEnquiryController(CrmService crmService) {
        this.crmService = crmService;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteEnquiry(@PathVariable String id) {
        crmService.deleteEnquiry(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }
}
