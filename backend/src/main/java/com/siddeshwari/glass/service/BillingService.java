package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.InvoiceDto;
import com.siddeshwari.glass.dto.PaymentDto;
import com.siddeshwari.glass.dto.QuotationDto;

import java.util.List;
import java.util.Map;

public interface BillingService {
    List<QuotationDto> getAllQuotations();
    List<InvoiceDto> getAllInvoices();
    List<PaymentDto> getAllPayments();
    QuotationDto createQuotation(QuotationDto request);
    QuotationDto updateQuotation(String id, QuotationDto request);
    void deleteDraftQuotation(String id);
    Map<String, Object> convertQuotationToInvoice(String quotationId);
    InvoiceDto updateInvoice(String id, InvoiceDto request);
    PaymentDto recordPayment(PaymentDto request);
}
