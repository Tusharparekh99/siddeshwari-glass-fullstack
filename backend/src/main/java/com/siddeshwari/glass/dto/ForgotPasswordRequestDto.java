package com.siddeshwari.glass.dto;

import jakarta.validation.constraints.NotBlank;

public class ForgotPasswordRequestDto {
    @NotBlank(message = "Enter your registered Mobile No or Email.")
    private String identifier;

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }
}
