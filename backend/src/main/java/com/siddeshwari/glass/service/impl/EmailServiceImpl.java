package com.siddeshwari.glass.service.impl;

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
            return true;
        } catch (Exception ex) {
            log.warn("Failed to dispatch password reset email to {}: {}", toEmail, ex.getMessage());
            return false;
        }
    }
}
