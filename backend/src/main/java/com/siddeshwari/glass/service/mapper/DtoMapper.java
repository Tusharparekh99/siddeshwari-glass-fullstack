package com.siddeshwari.glass.service.mapper;

import com.siddeshwari.glass.dto.*;
import com.siddeshwari.glass.model.*;

import java.util.ArrayList;
import java.util.LinkedHashMap;

public final class DtoMapper {

    private DtoMapper() {}

    public static AdminProfileDto toAdminProfileDto(AdminUser user) {
        if (user == null) return null;
        AdminProfileDto dto = new AdminProfileDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setMobile(user.getMobile());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        return dto;
    }

    public static CompanySettingsDto toSettingsDto(CompanySettings s) {
        CompanySettingsDto dto = new CompanySettingsDto();
        if (s == null) return dto;
        dto.setCompanyName(s.getCompanyName());
        dto.setTagline(s.getTagline());
        dto.setAddress(s.getAddress());
        dto.setPhone(s.getPhone());
        dto.setWhatsapp(s.getWhatsapp());
        dto.setEmail(s.getEmail());
        dto.setGstin(s.getGstin());
        dto.setBusinessHours(s.getBusinessHours());
        dto.setUpiId(s.getUpiId());
        dto.setBankDetails(s.getBankDetails());
        dto.setTerms(s.getTerms());
        dto.setDefaultGstPercent(s.getDefaultGstPercent());
        dto.setDefaultLabourCharge(s.getDefaultLabourCharge());
        dto.setDefaultInstallationCharge(s.getDefaultInstallationCharge());
        dto.setDefaultTransportCharge(s.getDefaultTransportCharge());
        dto.setProductCategories(s.getProductCategories() != null ? new LinkedHashMap<>(s.getProductCategories()) : new LinkedHashMap<>());
        dto.setProjectCategories(s.getProjectCategories() != null ? new LinkedHashMap<>(s.getProjectCategories()) : new LinkedHashMap<>());
        return dto;
    }

    public static ProductDto toProductDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setCode(p.getCode());
        dto.setName(p.getName());
        dto.setMainCategory(p.getMainCategory());
        dto.setSubcategory(p.getSubcategory());
        dto.setDescription(p.getDescription());
        dto.setImage(p.getImage());
        dto.setThicknesses(p.getThicknesses() != null ? new ArrayList<>(p.getThicknesses()) : new ArrayList<>());
        dto.setDefaultThickness(p.getDefaultThickness());
        dto.setSizes(p.getSizes() != null ? new ArrayList<>(p.getSizes()) : new ArrayList<>());
        dto.setUnit(p.getUnit());
        dto.setPrice(p.getPrice());
        dto.setFeatured(p.isFeatured());
        dto.setStatus(p.getStatus());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setSpecs(p.getSpecs() != null ? new LinkedHashMap<>(p.getSpecs()) : new LinkedHashMap<>());
        return dto;
    }

    public static Product toProductEntity(ProductDto dto) {
        Product p = new Product();
        p.setId(dto.getId());
        p.setCode(dto.getCode());
        p.setName(dto.getName());
        p.setMainCategory(dto.getMainCategory());
        p.setSubcategory(dto.getSubcategory());
        p.setDescription(dto.getDescription());
        p.setImage(dto.getImage());
        p.setThicknesses(dto.getThicknesses() != null ? new ArrayList<>(dto.getThicknesses()) : new ArrayList<>());
        p.setDefaultThickness(dto.getDefaultThickness());
        p.setSizes(dto.getSizes() != null ? new ArrayList<>(dto.getSizes()) : new ArrayList<>());
        p.setUnit(dto.getUnit());
        p.setPrice(dto.getPrice());
        p.setFeatured(dto.isFeatured());
        p.setStatus(dto.getStatus());
        p.setCreatedAt(dto.getCreatedAt());
        p.setSpecs(dto.getSpecs() != null ? new LinkedHashMap<>(dto.getSpecs()) : new LinkedHashMap<>());
        return p;
    }

    public static ProjectDto toProjectDto(Project p, boolean includePrivateCustomerId) {
        ProjectDto dto = new ProjectDto();
        dto.setId(p.getId());
        dto.setCode(p.getCode());
        dto.setName(p.getName());
        dto.setMainCategory(p.getMainCategory());
        dto.setSubcategory(p.getSubcategory());
        dto.setProjectType(p.getProjectType());
        dto.setDescription(p.getDescription());
        dto.setLocation(p.getLocation());
        dto.setCompletionDate(p.getCompletionDate());
        dto.setImages(p.getImages() != null ? new ArrayList<>(p.getImages()) : new ArrayList<>());
        dto.setPrimaryImageIndex(p.getPrimaryImageIndex());
        dto.setFeatured(p.isFeatured());
        dto.setPublished(p.isPublished());
        dto.setDisplayOrder(p.getDisplayOrder());
        dto.setStatus(p.getStatus());
        dto.setCustomerId(includePrivateCustomerId ? p.getCustomerId() : null);
        return dto;
    }

    public static Project toProjectEntity(ProjectDto dto) {
        Project p = new Project();
        p.setId(dto.getId());
        p.setCode(dto.getCode());
        p.setName(dto.getName());
        p.setMainCategory(dto.getMainCategory());
        p.setSubcategory(dto.getSubcategory());
        p.setProjectType(dto.getProjectType());
        p.setDescription(dto.getDescription());
        p.setLocation(dto.getLocation());
        p.setCompletionDate(dto.getCompletionDate());
        p.setImages(dto.getImages() != null ? new ArrayList<>(dto.getImages()) : new ArrayList<>());
        p.setPrimaryImageIndex(dto.getPrimaryImageIndex());
        p.setFeatured(dto.isFeatured());
        p.setPublished(dto.isPublished());
        p.setDisplayOrder(dto.getDisplayOrder());
        p.setStatus(dto.getStatus());
        p.setCustomerId(dto.getCustomerId());
        return p;
    }

    public static CustomerDto toCustomerDto(Customer c) {
        CustomerDto dto = new CustomerDto();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setMobile(c.getMobile());
        dto.setWhatsapp(c.getWhatsapp());
        dto.setEmail(c.getEmail());
        dto.setAddress(c.getAddress());
        dto.setCity(c.getCity());
        dto.setState(c.getState());
        dto.setPincode(c.getPincode());
        dto.setType(c.getType());
        dto.setRegistrationDate(c.getRegistrationDate());
        dto.setStatus(c.getStatus());
        dto.setNotes(c.getNotes() != null ? new ArrayList<>(c.getNotes()) : new ArrayList<>());
        return dto;
    }

    public static Customer toCustomerEntity(CustomerDto dto) {
        Customer c = new Customer();
        c.setId(dto.getId());
        c.setName(dto.getName());
        c.setMobile(dto.getMobile());
        c.setWhatsapp(dto.getWhatsapp());
        c.setEmail(dto.getEmail());
        c.setAddress(dto.getAddress());
        c.setCity(dto.getCity());
        c.setState(dto.getState());
        c.setPincode(dto.getPincode());
        c.setType(dto.getType());
        c.setRegistrationDate(dto.getRegistrationDate());
        c.setStatus(dto.getStatus());
        c.setNotes(dto.getNotes() != null ? new ArrayList<>(dto.getNotes()) : new ArrayList<>());
        return c;
    }

    public static QuotationDto toQuotationDto(Quotation q) {
        QuotationDto dto = new QuotationDto();
        dto.setId(q.getId());
        dto.setQuotationNumber(q.getQuotationNumber());
        dto.setCustomerId(q.getCustomerId());
        dto.setDate(q.getDate());
        dto.setValidUntil(q.getValidUntil());
        dto.setStatus(q.getStatus());
        dto.setInvoiceId(q.getInvoiceId());
        dto.setItems(q.getItems() != null ? new ArrayList<>(q.getItems()) : new ArrayList<>());
        dto.setLabourCharges(q.getLabourCharges());
        dto.setInstallationCharges(q.getInstallationCharges());
        dto.setTransportationCharges(q.getTransportationCharges());
        dto.setOtherCharges(q.getOtherCharges());
        dto.setDiscount(q.getDiscount());
        dto.setGstPercent(q.getGstPercent());
        return dto;
    }

    public static Quotation toQuotationEntity(QuotationDto dto) {
        Quotation q = new Quotation();
        q.setId(dto.getId());
        q.setQuotationNumber(dto.getQuotationNumber());
        q.setCustomerId(dto.getCustomerId());
        q.setDate(dto.getDate());
        q.setValidUntil(dto.getValidUntil());
        q.setStatus(dto.getStatus());
        q.setInvoiceId(dto.getInvoiceId());
        q.setItems(dto.getItems() != null ? new ArrayList<>(dto.getItems()) : new ArrayList<>());
        q.setLabourCharges(dto.getLabourCharges());
        q.setInstallationCharges(dto.getInstallationCharges());
        q.setTransportationCharges(dto.getTransportationCharges());
        q.setOtherCharges(dto.getOtherCharges());
        q.setDiscount(dto.getDiscount());
        q.setGstPercent(dto.getGstPercent());
        return q;
    }

    public static InvoiceDto toInvoiceDto(Invoice inv) {
        InvoiceDto dto = new InvoiceDto();
        dto.setId(inv.getId());
        dto.setInvoiceNumber(inv.getInvoiceNumber());
        dto.setQuotationId(inv.getQuotationId());
        dto.setCustomerId(inv.getCustomerId());
        dto.setDate(inv.getDate());
        dto.setItems(inv.getItems() != null ? new ArrayList<>(inv.getItems()) : new ArrayList<>());
        dto.setLabourCharges(inv.getLabourCharges());
        dto.setInstallationCharges(inv.getInstallationCharges());
        dto.setTransportationCharges(inv.getTransportationCharges());
        dto.setOtherCharges(inv.getOtherCharges());
        dto.setDiscount(inv.getDiscount());
        dto.setGstPercent(inv.getGstPercent());
        return dto;
    }

    public static Invoice toInvoiceEntity(InvoiceDto dto) {
        Invoice inv = new Invoice();
        inv.setId(dto.getId());
        inv.setInvoiceNumber(dto.getInvoiceNumber());
        inv.setQuotationId(dto.getQuotationId());
        inv.setCustomerId(dto.getCustomerId());
        inv.setDate(dto.getDate());
        inv.setItems(dto.getItems() != null ? new ArrayList<>(dto.getItems()) : new ArrayList<>());
        inv.setLabourCharges(dto.getLabourCharges());
        inv.setInstallationCharges(dto.getInstallationCharges());
        inv.setTransportationCharges(dto.getTransportationCharges());
        inv.setOtherCharges(dto.getOtherCharges());
        inv.setDiscount(dto.getDiscount());
        inv.setGstPercent(dto.getGstPercent());
        return inv;
    }

    public static PaymentDto toPaymentDto(Payment p) {
        PaymentDto dto = new PaymentDto();
        dto.setId(p.getId());
        dto.setInvoiceId(p.getInvoiceId());
        dto.setCustomerId(p.getCustomerId());
        dto.setAmount(p.getAmount());
        dto.setMethod(p.getMethod());
        dto.setDate(p.getDate());
        dto.setReference(p.getReference());
        dto.setNote(p.getNote());
        return dto;
    }

    public static Payment toPaymentEntity(PaymentDto dto) {
        Payment p = new Payment();
        p.setId(dto.getId());
        p.setInvoiceId(dto.getInvoiceId());
        p.setCustomerId(dto.getCustomerId());
        p.setAmount(dto.getAmount());
        p.setMethod(dto.getMethod());
        p.setDate(dto.getDate());
        p.setReference(dto.getReference());
        p.setNote(dto.getNote());
        return p;
    }

    public static EnquiryDto toEnquiryDto(Enquiry e) {
        EnquiryDto dto = new EnquiryDto();
        dto.setId(e.getId());
        dto.setName(e.getName());
        dto.setMobile(e.getMobile());
        dto.setEmail(e.getEmail());
        dto.setSubject(e.getSubject());
        dto.setMessage(e.getMessage());
        dto.setDate(e.getDate());
        return dto;
    }
}
