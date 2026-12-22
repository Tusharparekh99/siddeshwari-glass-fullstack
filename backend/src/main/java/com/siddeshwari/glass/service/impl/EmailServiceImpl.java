package com.siddeshwari.glass.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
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
    private static final String EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

    private final JavaMailSender mailSender;
    private final String mailUsername;
    private final String webhookUrl;
    private final String webhookToken;
    private final String brevoApiKey;
    private final String emailJsServiceId;
    private final String emailJsTemplateId;
    private final String emailJsPublicKey;
    private final String emailJsPrivateKey;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public EmailServiceImpl(
            @Autowired(required = false) JavaMailSender mailSender,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${app.mail.webhook-url:}") String webhookUrl,
            @Value("${app.mail.webhook-token:}") String webhookToken,
            @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
            @Value("${app.mail.emailjs.service-id:}") String emailJsServiceId,
            @Value("${app.mail.emailjs.template-id:}") String emailJsTemplateId,
            @Value("${app.mail.emailjs.public-key:}") String emailJsPublicKey,
            @Value("${app.mail.emailjs.private-key:}") String emailJsPrivateKey,
            ObjectMapper objectMapper
    ) {
        this.mailSender = mailSender;
        this.mailUsername = trim(mailUsername);
        this.webhookUrl = trim(webhookUrl);
        this.webhookToken = trim(webhookToken);
        this.brevoApiKey = trim(brevoApiKey);
        this.emailJsServiceId = trim(emailJsServiceId);
        this.emailJsTemplateId = trim(emailJsTemplateId);
        this.emailJsPublicKey = trim(emailJsPublicKey);
        this.emailJsPrivateKey = trim(emailJsPrivateKey);
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    @Override
    public boolean sendPasswordResetOtp(String toEmail, String adminName, String otpCode) {
        String subject = "Siddeshwari Admin Portal — Password Reset OTP";
        String body = "Hello " + adminName + ",\n\n" +
                "Your one-time password reset code is: " + otpCode + "\n" +
                "This code expires in 10 minutes. Do not share it with anyone.\n\n" +
                "Regards,\nSiddeshwari Glass & Aluminium Admin Security";
        boolean sent = sendEmail(toEmail, "", subject, body, adminName, "-");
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

        // Contact Us UI sends enquiry emails directly via @emailjs/browser when only EmailJS is configured,
        // so we skip duplicate backend EmailJS dispatch for enquiries unless Webhook/Brevo/SMTP is configured.
        boolean sent = false;
        if (!webhookUrl.isEmpty()) {
            sent = sendViaWebhook(recipient, customerEmail, subject, body);
        } else if (!brevoApiKey.isEmpty()) {
            sent = sendViaBrevo(recipient, customerEmail, subject, body);
        } else if (mailSender != null && !mailUsername.isEmpty()) {
            sent = sendViaSmtp(recipient, customerEmail, subject, body);
        }
        if (!sent) {
            log.info("[NEW ENQUIRY SAVED] {} | {} | {} | {} | {}",
                    enquiry.getId(), enquiry.getName(), enquiry.getMobile(), enquiry.getSubject(), enquiry.getMessage());
        }
        return sent;
    }

    private boolean sendEmail(String to, String replyTo, String subject, String body, String senderName, String mobile) {
        if (to == null || to.isBlank()) {
            return false;
        }
        if (!webhookUrl.isEmpty()) {
            return sendViaWebhook(to.trim(), replyTo, subject, body);
        }
        if (!brevoApiKey.isEmpty()) {
            return sendViaBrevo(to.trim(), replyTo, subject, body);
        }
        if (!emailJsPrivateKey.isEmpty() && !emailJsServiceId.isEmpty() && !emailJsTemplateId.isEmpty() && !emailJsPublicKey.isEmpty()) {
            return sendViaEmailJs(to.trim(), replyTo, subject, body, senderName, mobile);
        }
        return sendViaSmtp(to.trim(), replyTo, subject, body);
    }

    private boolean sendViaEmailJs(String to, String replyTo, String subject, String body, String senderName, String mobile) {
        try {
            Map<String, Object> templateParams = new LinkedHashMap<>();
            templateParams.put("to_email", to);
            templateParams.put("from_name", senderName != null ? senderName : "Siddeshwari Portal");
            templateParams.put("name", senderName != null ? senderName : "Siddeshwari Portal");
            templateParams.put("mobile", mobile != null ? mobile : "-");
            templateParams.put("user_email", replyTo != null && !replyTo.isBlank() ? replyTo : to);
            templateParams.put("email", replyTo != null && !replyTo.isBlank() ? replyTo : to);
            templateParams.put("reply_to", replyTo != null && !replyTo.isBlank() ? replyTo : to);
            templateParams.put("subject", subject);
            templateParams.put("title", subject);
            templateParams.put("message", body);

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("service_id", emailJsServiceId);
            payload.put("template_id", emailJsTemplateId);
            payload.put("user_id", emailJsPublicKey);
            payload.put("accessToken", emailJsPrivateKey);
            payload.put("template_params", templateParams);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(EMAILJS_ENDPOINT))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .header("Origin", "https://siddeshwari-glass-aluminum.vercel.app")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                log.info("Email dispatched via EmailJS HTTPS API to {} ({})", to, subject);
                return true;
            }
            log.warn("EmailJS API returned HTTP {}: {}", res.statusCode(), res.body());
            return false;
        } catch (Exception ex) {
            log.warn("EmailJS dispatch failed: {}", ex.getMessage());
            return false;
        }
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

    private boolean sendViaBrevo(String to, String replyTo, String subject, String body) {
        String senderEmail = !mailUsername.isEmpty() ? mailUsername : to;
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
                log.info("Email dispatched via Brevo HTTPS API to {} ({})", to, subject);
                return true;
            }
            log.warn("Brevo API returned HTTP {}: {}", res.statusCode(), res.body());
            return false;
        } catch (Exception ex) {
            log.warn("Brevo email dispatch failed: {}", ex.getMessage());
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
