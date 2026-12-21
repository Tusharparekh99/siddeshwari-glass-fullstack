package com.siddeshwari.glass.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Document(collection = "settings")
public class CompanySettings {
    @Id
    private String id = "DEFAULT";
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
    private double defaultGstPercent;
    private double defaultLabourCharge;
    private double defaultInstallationCharge;
    private double defaultTransportCharge;
    private String currentRole = "owner";
    private AdminCredentials adminCredentials = new AdminCredentials();
    private Map<String, List<String>> productCategories = new LinkedHashMap<>();
    private Map<String, List<String>> projectCategories = new LinkedHashMap<>();

    public static class AdminCredentials {
        private String mobile;
        private String email;
        private String password;

        public String getMobile() { return mobile; }
        public void setMobile(String mobile) { this.mobile = mobile; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public Map<String, Object> toPublicView() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("companyName", companyName);
        map.put("tagline", tagline);
        map.put("address", address);
        map.put("phone", phone);
        map.put("whatsapp", whatsapp);
        map.put("email", email);
        map.put("gstin", gstin);
        map.put("businessHours", businessHours);
        map.put("upiId", upiId);
        map.put("bankDetails", bankDetails);
        map.put("terms", terms);
        map.put("defaultGstPercent", defaultGstPercent);
        map.put("defaultLabourCharge", defaultLabourCharge);
        map.put("defaultInstallationCharge", defaultInstallationCharge);
        map.put("defaultTransportCharge", defaultTransportCharge);
        return map;
    }

    public void addProductCategory(String main, List<String> subs) {
        productCategories.put(main, new ArrayList<>(subs));
    }

    public void addProjectCategory(String main, List<String> subs) {
        projectCategories.put(main, new ArrayList<>(subs));
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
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
    public double getDefaultGstPercent() { return defaultGstPercent; }
    public void setDefaultGstPercent(double defaultGstPercent) { this.defaultGstPercent = defaultGstPercent; }
    public double getDefaultLabourCharge() { return defaultLabourCharge; }
    public void setDefaultLabourCharge(double defaultLabourCharge) { this.defaultLabourCharge = defaultLabourCharge; }
    public double getDefaultInstallationCharge() { return defaultInstallationCharge; }
    public void setDefaultInstallationCharge(double defaultInstallationCharge) { this.defaultInstallationCharge = defaultInstallationCharge; }
    public double getDefaultTransportCharge() { return defaultTransportCharge; }
    public void setDefaultTransportCharge(double defaultTransportCharge) { this.defaultTransportCharge = defaultTransportCharge; }
    public String getCurrentRole() { return currentRole; }
    public void setCurrentRole(String currentRole) { this.currentRole = currentRole; }
    public AdminCredentials getAdminCredentials() { return adminCredentials; }
    public void setAdminCredentials(AdminCredentials adminCredentials) { this.adminCredentials = adminCredentials; }
    public Map<String, List<String>> getProductCategories() { return productCategories; }
    public void setProductCategories(Map<String, List<String>> productCategories) { this.productCategories = productCategories; }
    public Map<String, List<String>> getProjectCategories() { return projectCategories; }
    public void setProjectCategories(Map<String, List<String>> projectCategories) { this.projectCategories = projectCategories; }
}
