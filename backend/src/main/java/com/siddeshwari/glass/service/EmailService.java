package com.siddeshwari.glass.service;

public interface EmailService {
    boolean sendPasswordResetOtp(String toEmail, String adminName, String otpCode);
}
