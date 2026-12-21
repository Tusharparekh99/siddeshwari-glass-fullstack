package com.siddeshwari.glass.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

@Service
public class TokenService {

    private final byte[] secretBytes;
    private final long ttlMillis;

    public TokenService(
            @Value("${app.auth.secret}") String secret,
            @Value("${app.auth.ttl-hours:24}") long ttlHours
    ) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.ttlMillis = ttlHours * 3600_000L;
    }

    public String issueToken(String subject) {
        long expiresAt = Instant.now().toEpochMilli() + ttlMillis;
        String payload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString((subject + "|" + expiresAt).getBytes(StandardCharsets.UTF_8));
        String sig = sign(payload);
        return payload + "." + sig;
    }

    public boolean validateToken(String token) {
        if (token == null || token.isBlank()) return false;
        String[] parts = token.split("\\.");
        if (parts.length != 2) return false;

        String expectedSig = sign(parts[0]);
        if (!MessageDigest.isEqual(
                expectedSig.getBytes(StandardCharsets.UTF_8),
                parts[1].getBytes(StandardCharsets.UTF_8)
        )) {
            return false;
        }

        try {
            String decoded = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            String[] fields = decoded.split("\\|");
            if (fields.length != 2) return false;
            long expiresAt = Long.parseLong(fields[1]);
            return Instant.now().toEpochMilli() <= expiresAt;
        } catch (Exception ex) {
            return false;
        }
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
            byte[] raw = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign auth token", ex);
        }
    }
}
