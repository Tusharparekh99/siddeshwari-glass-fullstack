package com.siddeshwari.glass.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class UpdateAdminCredentialsDto {
    private String name;

    @NotBlank(message = "Admin mobile number is required.")
    private String mobile;

    @NotBlank(message = "Admin email is required.")
    @Email(message = "Enter a valid email address.")
    private String email;

    private String currentPassword;
    private String newPassword;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getCurrentPassword() { return currentPassword; }
    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
