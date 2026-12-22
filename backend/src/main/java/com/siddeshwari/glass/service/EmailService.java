package com.siddeshwari.glass.service;

import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;

public interface EmailService {
    boolean sendPasswordResetOtp(String toEmail, String adminName, String otpCode);
    boolean sendEnquiryNotification(CompanySettings settings, Enquiry enquiry);
}
