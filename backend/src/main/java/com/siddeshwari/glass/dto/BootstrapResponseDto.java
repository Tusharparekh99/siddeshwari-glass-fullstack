package com.siddeshwari.glass.dto;

import java.util.List;
import java.util.Map;

public class BootstrapResponseDto {
    private CompanySettingsDto settings;
    private AdminProfileDto currentAdmin;
    private Map<String, List<String>> productCategories;
    private Map<String, List<String>> projectCategories;
    private List<ProductDto> products;
    private List<ProjectDto> projects;
    private List<CustomerDto> customers;
    private List<QuotationDto> quotations;
    private List<InvoiceDto> invoices;
    private List<PaymentDto> payments;
    private List<EnquiryDto> enquiries;

    public CompanySettingsDto getSettings() { return settings; }
    public void setSettings(CompanySettingsDto settings) { this.settings = settings; }
    public AdminProfileDto getCurrentAdmin() { return currentAdmin; }
    public void setCurrentAdmin(AdminProfileDto currentAdmin) { this.currentAdmin = currentAdmin; }
    public Map<String, List<String>> getProductCategories() { return productCategories; }
    public void setProductCategories(Map<String, List<String>> productCategories) { this.productCategories = productCategories; }
    public Map<String, List<String>> getProjectCategories() { return projectCategories; }
    public void setProjectCategories(Map<String, List<String>> projectCategories) { this.projectCategories = projectCategories; }
    public List<ProductDto> getProducts() { return products; }
    public void setProducts(List<ProductDto> products) { this.products = products; }
    public List<ProjectDto> getProjects() { return projects; }
    public void setProjects(List<ProjectDto> projects) { this.projects = projects; }
    public List<CustomerDto> getCustomers() { return customers; }
    public void setCustomers(List<CustomerDto> customers) { this.customers = customers; }
    public List<QuotationDto> getQuotations() { return quotations; }
    public void setQuotations(List<QuotationDto> quotations) { this.quotations = quotations; }
    public List<InvoiceDto> getInvoices() { return invoices; }
    public void setInvoices(List<InvoiceDto> invoices) { this.invoices = invoices; }
    public List<PaymentDto> getPayments() { return payments; }
    public void setPayments(List<PaymentDto> payments) { this.payments = payments; }
    public List<EnquiryDto> getEnquiries() { return enquiries; }
    public void setEnquiries(List<EnquiryDto> enquiries) { this.enquiries = enquiries; }
}
