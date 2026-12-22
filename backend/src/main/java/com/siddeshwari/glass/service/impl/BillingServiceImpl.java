package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.InvoiceDto;
import com.siddeshwari.glass.dto.PaymentDto;
import com.siddeshwari.glass.dto.QuotationDto;
import com.siddeshwari.glass.exception.BadRequestException;
import com.siddeshwari.glass.exception.ResourceNotFoundException;
import com.siddeshwari.glass.model.Invoice;
import com.siddeshwari.glass.model.Payment;
import com.siddeshwari.glass.model.Quotation;
import com.siddeshwari.glass.repository.InvoiceRepository;
import com.siddeshwari.glass.repository.PaymentRepository;
import com.siddeshwari.glass.repository.QuotationRepository;
import com.siddeshwari.glass.service.BillingService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class BillingServiceImpl implements BillingService {

    private final QuotationRepository quotationRepo;
    private final InvoiceRepository invoiceRepo;
    private final PaymentRepository paymentRepo;

    public BillingServiceImpl(
            QuotationRepository quotationRepo,
            InvoiceRepository invoiceRepo,
            PaymentRepository paymentRepo
    ) {
        this.quotationRepo = quotationRepo;
        this.invoiceRepo = invoiceRepo;
        this.paymentRepo = paymentRepo;
    }

    @Override
    public List<QuotationDto> getAllQuotations() {
        return quotationRepo.findAll().stream().map(DtoMapper::toQuotationDto).toList();
    }

    @Override
    public List<InvoiceDto> getAllInvoices() {
        return invoiceRepo.findAll().stream().map(DtoMapper::toInvoiceDto).toList();
    }

    @Override
    public List<PaymentDto> getAllPayments() {
        return paymentRepo.findAll().stream().map(DtoMapper::toPaymentDto).toList();
    }

    @Override
    public QuotationDto createQuotation(QuotationDto request) {
        Quotation q = DtoMapper.toQuotationEntity(request);
        if (q.getId() == null || q.getId().isBlank()) {
            long num = quotationRepo.count() + 1;
            String qNum = String.format("QT-2026-%03d", num);
            while (quotationRepo.existsById(qNum)) {
                num++;
                qNum = String.format("QT-2026-%03d", num);
            }
            q.setId(qNum);
            if (q.getQuotationNumber() == null || q.getQuotationNumber().isBlank()) {
                q.setQuotationNumber(qNum);
            }
        }
        if (q.getDate() == null || q.getDate().isBlank()) {
            q.setDate(LocalDate.now().toString());
        }
        if (q.getStatus() == null || q.getStatus().isBlank()) {
            q.setStatus("Draft");
        }
        return DtoMapper.toQuotationDto(quotationRepo.save(q));
    }

    @Override
    public QuotationDto updateQuotation(String id, QuotationDto request) {
        if (!quotationRepo.existsById(id)) {
            throw new ResourceNotFoundException("Quotation not found: " + id);
        }
        Quotation q = DtoMapper.toQuotationEntity(request);
        q.setId(id);
        if (q.getQuotationNumber() == null || q.getQuotationNumber().isBlank()) {
            q.setQuotationNumber(id);
        }
        return DtoMapper.toQuotationDto(quotationRepo.save(q));
    }

    @Override
    public void deleteDraftQuotation(String id) {
        Quotation existing = quotationRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found: " + id));
        if (!"Draft".equals(existing.getStatus())) {
            throw new BadRequestException("Only Draft quotations can be deleted.");
        }
        quotationRepo.deleteById(id);
    }

    @Override
    public Map<String, Object> convertQuotationToInvoice(String quotationId) {
        Quotation q = quotationRepo.findById(quotationId)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found: " + quotationId));

        if (q.getInvoiceId() != null && !q.getInvoiceId().isBlank() && invoiceRepo.existsById(q.getInvoiceId())) {
            Invoice existingInv = invoiceRepo.findById(q.getInvoiceId()).orElseThrow();
            return Map.of(
                    "quotation", DtoMapper.toQuotationDto(q),
                    "invoice", DtoMapper.toInvoiceDto(existingInv)
            );
        }

        long num = invoiceRepo.count() + 1;
        String invId = String.format("INV-2026-%03d", num);
        while (invoiceRepo.existsById(invId)) {
            num++;
            invId = String.format("INV-2026-%03d", num);
        }

        Invoice inv = new Invoice();
        inv.setId(invId);
        inv.setInvoiceNumber(invId);
        inv.setQuotationId(q.getId());
        inv.setCustomerId(q.getCustomerId());
        inv.setDate(LocalDate.now().toString());
        inv.setItems(q.getItems() != null ? new ArrayList<>(q.getItems()) : new ArrayList<>());
        inv.setLabourCharges(q.getLabourCharges());
        inv.setInstallationCharges(q.getInstallationCharges());
        inv.setTransportationCharges(q.getTransportationCharges());
        inv.setOtherCharges(q.getOtherCharges());
        inv.setDiscount(q.getDiscount());
        inv.setGstPercent(q.getGstPercent());
        invoiceRepo.save(inv);

        q.setStatus("Converted to Invoice");
        q.setInvoiceId(invId);
        quotationRepo.save(q);

        return Map.of(
                "quotation", DtoMapper.toQuotationDto(q),
                "invoice", DtoMapper.toInvoiceDto(inv)
        );
    }

    @Override
    public InvoiceDto updateInvoice(String id, InvoiceDto request) {
        Invoice existing = invoiceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + id));
        Invoice inv = DtoMapper.toInvoiceEntity(request);
        inv.setId(id);
        if (inv.getInvoiceNumber() == null || inv.getInvoiceNumber().isBlank()) {
            inv.setInvoiceNumber(existing.getInvoiceNumber());
        }
        return DtoMapper.toInvoiceDto(invoiceRepo.save(inv));
    }

    @Override
    public PaymentDto recordPayment(PaymentDto request) {
        Payment p = DtoMapper.toPaymentEntity(request);
        if (p.getId() == null || p.getId().isBlank()) {
            long num = paymentRepo.count() + 1;
            String payId = "PAY-" + (1000 + num);
            while (paymentRepo.existsById(payId)) {
                num++;
                payId = "PAY-" + (1000 + num);
            }
            p.setId(payId);
        }
        if (p.getDate() == null || p.getDate().isBlank()) {
            p.setDate(LocalDate.now().toString());
        }
        return DtoMapper.toPaymentDto(paymentRepo.save(p));
    }
}
