package com.siddeshwari.glass.dto;

import com.siddeshwari.glass.model.Customer;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;

public class CustomerDto {
    private String id;
    @NotBlank(message = "Customer name is required.")
    private String name;
    @NotBlank(message = "Mobile number is required.")
    private String mobile;
    private String whatsapp;
    private String email;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String type;
    private String registrationDate;
    private String status;
    private List<Customer.CustomerNote> notes = new ArrayList<>();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(String registrationDate) { this.registrationDate = registrationDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<Customer.CustomerNote> getNotes() { return notes; }
    public void setNotes(List<Customer.CustomerNote> notes) { this.notes = notes; }
}
