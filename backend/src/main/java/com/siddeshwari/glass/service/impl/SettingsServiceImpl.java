package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.CategoriesUpdateDto;
import com.siddeshwari.glass.dto.CompanySettingsDto;
import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.repository.*;
import com.siddeshwari.glass.service.AuthService;
import com.siddeshwari.glass.service.SettingsService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.util.Comparator;

@Service
public class SettingsServiceImpl implements SettingsService {

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final CustomerRepository customerRepo;
    private final QuotationRepository quotationRepo;
    private final InvoiceRepository invoiceRepo;
    private final PaymentRepository paymentRepo;
    private final EnquiryRepository enquiryRepo;
    private final AuthService authService;

    public SettingsServiceImpl(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            CustomerRepository customerRepo,
            QuotationRepository quotationRepo,
            InvoiceRepository invoiceRepo,
            PaymentRepository paymentRepo,
            EnquiryRepository enquiryRepo,
            AuthService authService
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.customerRepo = customerRepo;
        this.quotationRepo = quotationRepo;
        this.invoiceRepo = invoiceRepo;
        this.paymentRepo = paymentRepo;
        this.enquiryRepo = enquiryRepo;
        this.authService = authService;
    }

    @Override
    public BootstrapResponseDto getAdminBootstrap(String adminId) {
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        BootstrapResponseDto res = new BootstrapResponseDto();
        res.setSettings(DtoMapper.toSettingsDto(settings));
        res.setCurrentAdmin(authService.getAdminProfile(adminId));
        res.setProductCategories(settings.getProductCategories());
        res.setProjectCategories(settings.getProjectCategories());
        res.setProducts(productRepo.findAll().stream().map(DtoMapper::toProductDto).toList());
        res.setProjects(projectRepo.findAll().stream()
                .sorted(Comparator.comparingInt(p -> p.getDisplayOrder()))
                .map(p -> DtoMapper.toProjectDto(p, true))
                .toList());
        res.setCustomers(customerRepo.findAll().stream().map(DtoMapper::toCustomerDto).toList());
        res.setQuotations(quotationRepo.findAll().stream().map(DtoMapper::toQuotationDto).toList());
        res.setInvoices(invoiceRepo.findAll().stream().map(DtoMapper::toInvoiceDto).toList());
        res.setPayments(paymentRepo.findAll().stream().map(DtoMapper::toPaymentDto).toList());
        res.setEnquiries(enquiryRepo.findAll().stream().map(DtoMapper::toEnquiryDto).toList());
        return res;
    }

    @Override
    public CompanySettingsDto updateSettings(CompanySettingsDto request) {
        CompanySettings s = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        s.setId("DEFAULT");
        if (request.getCompanyName() != null) s.setCompanyName(request.getCompanyName());
        if (request.getTagline() != null) s.setTagline(request.getTagline());
        if (request.getAddress() != null) s.setAddress(request.getAddress());
        if (request.getPhone() != null) s.setPhone(request.getPhone());
        if (request.getWhatsapp() != null) s.setWhatsapp(request.getWhatsapp());
        if (request.getEmail() != null) s.setEmail(request.getEmail());
        if (request.getGstin() != null) s.setGstin(request.getGstin());
        if (request.getBusinessHours() != null) s.setBusinessHours(request.getBusinessHours());
        if (request.getUpiId() != null) s.setUpiId(request.getUpiId());
        if (request.getBankDetails() != null) s.setBankDetails(request.getBankDetails());
        if (request.getTerms() != null) s.setTerms(request.getTerms());
        if (request.getDefaultGstPercent() != null) s.setDefaultGstPercent(request.getDefaultGstPercent());
        if (request.getDefaultLabourCharge() != null) s.setDefaultLabourCharge(request.getDefaultLabourCharge());
        if (request.getDefaultInstallationCharge() != null) s.setDefaultInstallationCharge(request.getDefaultInstallationCharge());
        if (request.getDefaultTransportCharge() != null) s.setDefaultTransportCharge(request.getDefaultTransportCharge());
        settingsRepo.save(s);
        return DtoMapper.toSettingsDto(s);
    }

    @Override
    public CategoriesUpdateDto updateCategories(CategoriesUpdateDto request) {
        CompanySettings s = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        s.setId("DEFAULT");
        if (request.getProductCategories() != null) s.setProductCategories(request.getProductCategories());
        if (request.getProjectCategories() != null) s.setProjectCategories(request.getProjectCategories());
        settingsRepo.save(s);
        CategoriesUpdateDto out = new CategoriesUpdateDto();
        out.setProductCategories(s.getProductCategories());
        out.setProjectCategories(s.getProjectCategories());
        return out;
    }

    @Override
    public BootstrapResponseDto flushAllBusinessData(String adminId) {
        productRepo.deleteAll();
        projectRepo.deleteAll();
        customerRepo.deleteAll();
        quotationRepo.deleteAll();
        invoiceRepo.deleteAll();
        paymentRepo.deleteAll();
        enquiryRepo.deleteAll();
        return getAdminBootstrap(adminId);
    }
}
