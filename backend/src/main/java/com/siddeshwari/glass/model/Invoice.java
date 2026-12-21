package com.siddeshwari.glass.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "invoices")
public class Invoice {
    @Id
    private String id;
    private String invoiceNumber;
    private String quotationId;
    private String customerId;
    private String date;
    private List<DocumentItem> items = new ArrayList<>();
    private double labourCharges;
    private double installationCharges;
    private double transportationCharges;
    private double otherCharges;
    private double discount;
    private double gstPercent;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }
    public String getQuotationId() { return quotationId; }
    public void setQuotationId(String quotationId) { this.quotationId = quotationId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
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
