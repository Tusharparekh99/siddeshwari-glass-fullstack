package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.InvoiceDto;
import com.siddeshwari.glass.dto.PaymentDto;
import com.siddeshwari.glass.dto.QuotationDto;
import com.siddeshwari.glass.service.BillingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminBillingController {

    private final BillingService billingService;

    public AdminBillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping("/quotations")
    public ResponseEntity<QuotationDto> createQuotation(@Valid @RequestBody QuotationDto request) {
        return ResponseEntity.ok(billingService.createQuotation(request));
    }

    @PutMapping("/quotations/{id}")
    public ResponseEntity<QuotationDto> updateQuotation(@PathVariable String id, @Valid @RequestBody QuotationDto request) {
        return ResponseEntity.ok(billingService.updateQuotation(id, request));
    }

    @DeleteMapping("/quotations/{id}")
    public ResponseEntity<Map<String, String>> deleteDraftQuotation(@PathVariable String id) {
        billingService.deleteDraftQuotation(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    @PostMapping("/quotations/{id}/convert")
    public ResponseEntity<Map<String, Object>> convertQuotationToInvoice(@PathVariable String id) {
        return ResponseEntity.ok(billingService.convertQuotationToInvoice(id));
    }

    @PutMapping("/invoices/{id}")
    public ResponseEntity<InvoiceDto> updateInvoice(@PathVariable String id, @Valid @RequestBody InvoiceDto request) {
        return ResponseEntity.ok(billingService.updateInvoice(id, request));
    }

    @PostMapping("/payments")
    public ResponseEntity<PaymentDto> recordPayment(@Valid @RequestBody PaymentDto request) {
        return ResponseEntity.ok(billingService.recordPayment(request));
    }
}
