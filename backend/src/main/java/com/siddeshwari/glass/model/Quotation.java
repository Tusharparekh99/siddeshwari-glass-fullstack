package com.siddeshwari.glass.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "quotations")
public class Quotation {
    @Id
    private String id;
    private String quotationNumber;
    private String customerId;
    private String date;
    private String validUntil;
    private String status = "Draft";
    private String invoiceId;
    private List<DocumentItem> items = new ArrayList<>();
    private double labourCharges;
    private double installationCharges;
    private double transportationCharges;
    private double otherCharges;
    private double discount;
    private double gstPercent;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getQuotationNumber() { return quotationNumber; }
    public void setQuotationNumber(String quotationNumber) { this.quotationNumber = quotationNumber; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getValidUntil() { return validUntil; }
    public void setValidUntil(String validUntil) { this.validUntil = validUntil; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getInvoiceId() { return invoiceId; }
    public void setInvoiceId(String invoiceId) { this.invoiceId = invoiceId; }
    public List<DocumentItem> getItems() { return items; }
    public void setItems(List<DocumentItem> items) { this.items = items; }
    public double getLabourCharges() { return labourCharges; }
    public void setLabourCharges(double labourCharges) { this.labourCharges = labourCharges; }
    public double getInstallationCharges() { return installationCharges; }
    public void setInstallationCharges(double installationCharges) { this.installationCharges = installationCharges; }
    public double getTransportationCharges() { return transportationCharges; }
    public void setTransportationCharges(double transportationCharges) { this.transportationCharges = transportationCharges; }
    public double getOtherCharges() { return otherCharges; }
    public void setOtherCharges(double otherCharges) { this.otherCharges = otherCharges; }
    public double getDiscount() { return discount; }
    public void setDiscount(double discount) { this.discount = discount; }
    public double getGstPercent() { return gstPercent; }
    public void setGstPercent(double gstPercent) { this.gstPercent = gstPercent; }
}
