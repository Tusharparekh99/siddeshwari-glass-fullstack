package com.siddeshwari.glass.dto;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class CompanySettingsDto {
    private String companyName;
    private String tagline;
    private String address;
    private String phone;
    private String whatsapp;
    private String email;
    private String gstin;
    private String businessHours;
    private String upiId;
    private String bankDetails;
    private String terms;
    private Double defaultGstPercent;
    private Double defaultLabourCharge;
    private Double defaultInstallationCharge;
    private Double defaultTransportCharge;
    private Map<String, List<String>> productCategories = new LinkedHashMap<>();
    private Map<String, List<String>> projectCategories = new LinkedHashMap<>();

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }
    public String getBusinessHours() { return businessHours; }
    public void setBusinessHours(String businessHours) { this.businessHours = businessHours; }
    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }
    public String getBankDetails() { return bankDetails; }
    public void setBankDetails(String bankDetails) { this.bankDetails = bankDetails; }
    public String getTerms() { return terms; }
    public void setTerms(String terms) { this.terms = terms; }
    public Double getDefaultGstPercent() { return defaultGstPercent; }
    public void setDefaultGstPercent(Double defaultGstPercent) { this.defaultGstPercent = defaultGstPercent; }
    public Double getDefaultLabourCharge() { return defaultLabourCharge; }
    public void setDefaultLabourCharge(Double defaultLabourCharge) { this.defaultLabourCharge = defaultLabourCharge; }
    public Double getDefaultInstallationCharge() { return defaultInstallationCharge; }
    public void setDefaultInstallationCharge(Double defaultInstallationCharge) { this.defaultInstallationCharge = defaultInstallationCharge; }
    public Double getDefaultTransportCharge() { return defaultTransportCharge; }
    public void setDefaultTransportCharge(Double defaultTransportCharge) { this.defaultTransportCharge = defaultTransportCharge; }
    public Map<String, List<String>> getProductCategories() { return productCategories; }
    public void setProductCategories(Map<String, List<String>> productCategories) { this.productCategories = productCategories; }
    public Map<String, List<String>> getProjectCategories() { return projectCategories; }
    public void setProjectCategories(Map<String, List<String>> projectCategories) { this.projectCategories = projectCategories; }
}
