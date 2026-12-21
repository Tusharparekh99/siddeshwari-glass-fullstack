package com.siddeshwari.glass.dto;

public class LoginResponseDto {
    private String token;
    private AdminProfileDto admin;

    public LoginResponseDto() {}
    public LoginResponseDto(String token, AdminProfileDto admin) {
        this.token = token;
        this.admin = admin;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public AdminProfileDto getAdmin() { return admin; }
    public void setAdmin(AdminProfileDto admin) { this.admin = admin; }
}
