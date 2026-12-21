package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.CustomerDto;
import com.siddeshwari.glass.service.CrmService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCrmController {

    private final CrmService crmService;

    public AdminCrmController(CrmService crmService) {
        this.crmService = crmService;
    }

    @PostMapping
    public ResponseEntity<CustomerDto> createCustomer(@Valid @RequestBody CustomerDto request) {
        return ResponseEntity.ok(crmService.createCustomer(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerDto> updateCustomer(@PathVariable String id, @Valid @RequestBody CustomerDto request) {
        return ResponseEntity.ok(crmService.updateCustomer(id, request));
    }

    @PostMapping("/{id}/notes")
    public ResponseEntity<CustomerDto> addCustomerNote(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(crmService.addCustomerNote(id, body.get("text"), body.get("author")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable String id) {
        crmService.deleteCustomer(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }
}
