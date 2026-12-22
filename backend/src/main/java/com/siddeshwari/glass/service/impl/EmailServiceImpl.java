package com.siddeshwari.glass.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);
    private static final String BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

    private final JavaMailSender mailSender;
    private final CompanySettingsRepository settingsRepo;
    private final String mailUsername;
    private final String webhookUrl;
    private final String webhookToken;
    private final String brevoApiKey;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public EmailServiceImpl(
            @Autowired(required = false) JavaMailSender mailSender,
            CompanySettingsRepository settingsRepo,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${app.mail.webhook-url:}") String webhookUrl,
            @Value("${app.mail.webhook-token:}") String webhookToken,
            @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
            ObjectMapper objectMapper
    ) {
        this.mailSender = mailSender;
        this.settingsRepo = settingsRepo;
        this.mailUsername = trim(mailUsername);
        this.webhookUrl = trim(webhookUrl);
        this.webhookToken = trim(webhookToken);
        this.brevoApiKey = trim(brevoApiKey);
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        log.info("EmailService initialized | brevoConfigured={} | webhookConfigured={} | sender={}",
                !this.brevoApiKey.isEmpty(), !this.webhookUrl.isEmpty(),
                !this.mailUsername.isEmpty() ? this.mailUsername : "(company-settings fallback)");
    }

    @Override
    public boolean sendPasswordResetOtp(String toEmail, String adminName, String otpCode) {
        String subject = "Siddeshwari Admin Portal — Password Reset OTP";
        String body = "Hello " + adminName + ",\n\n" +
                "Your one-time password reset code is: " + otpCode + "\n" +
                "This code expires in 10 minutes. Do not share it with anyone.\n\n" +
                "Regards,\nSiddeshwari Glass & Aluminium Admin Security";
        boolean sent = sendEmail(toEmail, "", subject, body);
        if (!sent) {
            log.info("[PASSWORD RESET OTP] Admin: {} ({}) | OTP: {}", adminName, toEmail, otpCode);
        }
        return sent;
    }

    @Override
    public boolean sendEnquiryNotification(CompanySettings settings, Enquiry enquiry) {
        String recipient = (settings != null && settings.getEmail() != null && !settings.getEmail().isBlank())
                ? settings.getEmail().trim()
                : mailUsername;
        String companyName = (settings != null && settings.getCompanyName() != null)
                ? settings.getCompanyName() : "Siddeshwari Glass & Aluminium Co.";
        String subject = "New Website Enquiry [" + enquiry.getId() + "]: " + enquiry.getSubject();
        String customerEmail = (enquiry.getEmail() != null && !enquiry.getEmail().isBlank())
                ? enquiry.getEmail().trim() : "";
        String body = "New customer enquiry received on " + companyName + " website:\n\n" +
                "Enquiry ID: " + enquiry.getId() + "\n" +
                "Date: " + enquiry.getDate() + "\n" +
                "Customer Name: " + enquiry.getName() + "\n" +
                "Mobile Number: " + enquiry.getMobile() + "\n" +
                "Email Address: " + (!customerEmail.isEmpty() ? customerEmail : "Not provided") + "\n" +
                "Subject: " + enquiry.getSubject() + "\n\n" +
                "Message:\n" + enquiry.getMessage() + "\n";

        log.info("Dispatching enquiry {} email -> to={}, replyTo={}", enquiry.getId(), recipient, customerEmail);
        boolean sent = sendEmail(recipient, customerEmail, subject, body);
        if (!sent) {
            log.info("[NEW ENQUIRY SAVED] {} | {} | {} | {} | {}",
                    enquiry.getId(), enquiry.getName(), enquiry.getMobile(), enquiry.getSubject(), enquiry.getMessage());
        }
        return sent;
    }

    private boolean sendEmail(String to, String replyTo, String subject, String body) {
        if (to == null || to.isBlank()) {
            return false;
        }
        if (!brevoApiKey.isEmpty()) {
            return sendViaBrevo(to.trim(), replyTo, subject, body);
        }
        if (!webhookUrl.isEmpty()) {
            return sendViaWebhook(to.trim(), replyTo, subject, body);
        }
        return sendViaSmtp(to.trim(), replyTo, subject, body);
    }

    private boolean sendViaBrevo(String to, String replyTo, String subject, String body) {
        String senderEmail = resolveBusinessSenderEmail();
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sender", Map.of("name", "Siddeshwari Glass & Aluminium Co.", "email", senderEmail));
            payload.put("to", List.of(Map.of("email", to)));
            if (replyTo != null && !replyTo.isBlank()) {
                payload.put("replyTo", Map.of("email", replyTo.trim()));
            }
            payload.put("subject", subject);
            payload.put("textContent", body);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(BREVO_ENDPOINT))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .header("api-key", brevoApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                log.info("Email dispatched via Brevo HTTPS API | from={} | to={} | replyTo={} | subject={} | response={}",
                        senderEmail, to, (replyTo != null && !replyTo.isBlank()) ? replyTo : "-", subject, res.body());
                return true;
            }
            log.warn("Brevo API returned HTTP {}: {}", res.statusCode(), res.body());
            return false;
        } catch (Exception ex) {
            log.warn("Brevo email dispatch failed: {}", ex.getMessage());
            return false;
        }
    }

    private String resolveBusinessSenderEmail() {
        if (!mailUsername.isEmpty()) {
            return mailUsername;
        }
        return settingsRepo.findById("DEFAULT")
                .map(CompanySettings::getEmail)
                .filter(e -> e != null && !e.isBlank())
                .map(String::trim)
                .orElse("siddheshwariglass23@gmail.com");
    }

    private boolean sendViaWebhook(String to, String replyTo, String subject, String body) {
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("to", to);
            payload.put("replyTo", replyTo != null ? replyTo : "");
            payload.put("subject", subject);
            payload.put("body", body);
            if (!webhookToken.isEmpty()) {
                payload.put("token", webhookToken);
            }
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(webhookUrl))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                log.info("Email dispatched via HTTPS webhook to {} ({})", to, subject);
                return true;
            }
            log.warn("Email webhook returned HTTP {}: {}", res.statusCode(), res.body());
            return false;
        } catch (Exception ex) {
            log.warn("Email webhook dispatch failed: {}", ex.getMessage());
            return false;
        }
    }

    private boolean sendViaSmtp(String to, String replyTo, String subject, String body) {
        if (mailSender == null || mailUsername.isEmpty()) {
            return false;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailUsername);
            msg.setTo(to);
            if (replyTo != null && !replyTo.isBlank()) {
                msg.setReplyTo(replyTo.trim());
            }
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Email dispatched via SMTP from {} to {} ({})", mailUsername, to, subject);
            return true;
        } catch (Exception ex) {
            log.warn("SMTP email dispatch failed (Render free tier blocks outbound SMTP ports 25/465/587): {}", ex.getMessage());
            return false;
        }
    }

    private String trim(String val) {
        return val == null ? "" : val.trim();
    }
}
