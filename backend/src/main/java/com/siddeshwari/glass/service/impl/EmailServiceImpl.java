package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;
    private final String mailUsername;

    public EmailServiceImpl(
            @Autowired(required = false) JavaMailSender mailSender,
            @Value("${spring.mail.username:}") String mailUsername
    ) {
        this.mailSender = mailSender;
        this.mailUsername = mailUsername;
    }

    @Override
    public boolean sendPasswordResetOtp(String toEmail, String adminName, String otpCode) {
        if (mailSender == null || mailUsername == null || mailUsername.isBlank()) {
            log.info("[PASSWORD RESET OTP] SMTP not configured. Admin: {} ({}) | OTP: {}", adminName, toEmail, otpCode);
            return false;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailUsername);
            msg.setTo(toEmail);
            msg.setSubject("Siddeshwari Admin Portal — Password Reset OTP");
            msg.setText(
                    "Hello " + adminName + ",\n\n" +
                    "Your one-time password reset code is: " + otpCode + "\n" +
                    "This code expires in 10 minutes. Do not share it with anyone.\n\n" +
                    "Regards,\nSiddeshwari Glass & Aluminium Admin Security"
            );
            mailSender.send(msg);
            log.info("Password reset OTP email sent to {}", toEmail);
            return true;
        } catch (Exception ex) {
            log.warn("Failed to dispatch password reset email to {}: {}", toEmail, ex.getMessage());
            return false;
        }
    }

    @Override
    public boolean sendEnquiryNotification(CompanySettings settings, Enquiry enquiry) {
        String recipient = (settings != null && settings.getEmail() != null && !settings.getEmail().isBlank())
                ? settings.getEmail().trim()
                : mailUsername;
        if (mailSender == null || mailUsername == null || mailUsername.isBlank() || recipient == null || recipient.isBlank()) {
            log.info("[NEW ENQUIRY SAVED] {} | {} | {} | {} | {}",
                    enquiry.getId(), enquiry.getName(), enquiry.getMobile(), enquiry.getSubject(), enquiry.getMessage());
            return false;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailUsername);
            msg.setTo(recipient);
            if (enquiry.getEmail() != null && !enquiry.getEmail().isBlank()) {
                msg.setReplyTo(enquiry.getEmail().trim());
            }
            String companyName = (settings != null && settings.getCompanyName() != null)
                    ? settings.getCompanyName() : "Siddeshwari Glass & Aluminium Co.";
            msg.setSubject("New Website Enquiry [" + enquiry.getId() + "]: " + enquiry.getSubject());
            msg.setText(
                    "New customer enquiry received on " + companyName + " website:\n\n" +
                    "Enquiry ID: " + enquiry.getId() + "\n" +
                    "Date: " + enquiry.getDate() + "\n" +
                    "Customer Name: " + enquiry.getName() + "\n" +
                    "Mobile Number: " + enquiry.getMobile() + "\n" +
                    "Email Address: " + (enquiry.getEmail() != null && !enquiry.getEmail().isBlank() ? enquiry.getEmail() : "Not provided") + "\n" +
                    "Subject: " + enquiry.getSubject() + "\n\n" +
                    "Message:\n" + enquiry.getMessage() + "\n"
            );
            mailSender.send(msg);
            log.info("Enquiry notification email sent from {} to {} for {}", mailUsername, recipient, enquiry.getId());
            return true;
        } catch (Exception ex) {
            log.warn("Enquiry saved ({}), but SMTP email dispatch failed: {}", enquiry.getId(), ex.getMessage());
            return false;
        }
    }
}
