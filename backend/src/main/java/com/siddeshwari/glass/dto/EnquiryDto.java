package com.siddeshwari.glass.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class EnquiryDto {
    private String id;
    @NotBlank(message = "Customer name is required.")
    private String name;
    @NotBlank(message = "Mobile number is required.")
    @Pattern(
            regexp = "^[0-9+\\-\\s()]{10,20}$",
            message = "Mobile number must not contain alphabets and must have 10 to 15 digits."
    )
    private String mobile;
    @NotBlank(message = "Email address is required.")
    private String email;
    private String subject;
    @NotBlank(message = "Message is required.")
    private String message;
    private String date;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}
