package com.example.demo.util;

import com.example.demo.model.User;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;

/**
 * Enterprise JWT Utility
 * Standard RFC 7519 JSON Web Token implementation using HMAC-SHA256.
 * Signs and verifies tamper-proof tokens containing user ID, role, and granular permissions.
 */
@Component
public class JwtUtil {

    private final String secretKey;
    private final long expirationSeconds;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public JwtUtil(
            @Value("${jwt.secret:AromaCoffeeRoasterySecureCryptographicSecretKey2026!@#}") String secretKey,
            @Value("${jwt.expiration.seconds:86400}") long expirationSeconds // Default: 24 Hours
    ) {
        this.secretKey = secretKey;
        this.expirationSeconds = expirationSeconds;
    }

    public static class JwtClaims {
        private String sub;          // User ID
        private String email;
        private String name;
        private String role;
        private List<String> perms;  // Granular permissions
        private long iat;            // Issued At (seconds)
        private long exp;            // Expires At (seconds)

        public String getSub() { return sub; }
        public void setSub(String sub) { this.sub = sub; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public List<String> getPerms() { return perms != null ? perms : Collections.emptyList(); }
        public void setPerms(List<String> perms) { this.perms = perms; }
        public long getIat() { return iat; }
        public void setIat(long iat) { this.iat = iat; }
        public long getExp() { return exp; }
        public void setExp(long exp) { this.exp = exp; }

        public boolean isExpired() {
            return Instant.now().getEpochSecond() > exp;
        }
    }

    /**
     * Generates a signed JWT for the authenticated user.
     */
    public String generateToken(User user) {
        if (user == null) return null;
        try {
            long now = Instant.now().getEpochSecond();
            long exp = now + expirationSeconds;

            // 1. Header
            Map<String, Object> headerMap = new LinkedHashMap<>();
            headerMap.put("alg", "HS256");
            headerMap.put("typ", "JWT");
            String headerJson = objectMapper.writeValueAsString(headerMap);
            String headerB64 = Base64.getUrlEncoder().withoutPadding().encodeToString(headerJson.getBytes(StandardCharsets.UTF_8));

            // 2. Payload
            Map<String, Object> payloadMap = new LinkedHashMap<>();
            payloadMap.put("sub", user.getId());
            payloadMap.put("email", user.getEmail());
            payloadMap.put("name", user.getName());
            payloadMap.put("role", user.getRole() != null ? user.getRole().toUpperCase() : "CASHIER");
            payloadMap.put("perms", user.getPermissions() != null ? user.getPermissions() : Collections.emptyList());
            payloadMap.put("iat", now);
            payloadMap.put("exp", exp);

            String payloadJson = objectMapper.writeValueAsString(payloadMap);
            String payloadB64 = Base64.getUrlEncoder().withoutPadding().encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));

            // 3. Signature
            String signatureInput = headerB64 + "." + payloadB64;
            String signatureB64 = signHmacSha256(signatureInput, secretKey);

            return signatureInput + "." + signatureB64;
        } catch (Exception e) {
            throw new RuntimeException("Error generating cryptographic JWT token", e);
        }
    }

    /**
     * Validates a JWT's signature and expiration, returning parsed claims if valid.
     */
    public Optional<JwtClaims> validateAndParseToken(String token) {
        if (token == null || token.isBlank()) return Optional.empty();

        String[] parts = token.trim().split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }

        String headerB64 = parts[0];
        String payloadB64 = parts[1];
        String signatureB64 = parts[2];

        // 1. Verify cryptographic signature
        String signatureInput = headerB64 + "." + payloadB64;
        String expectedSignature = signHmacSha256(signatureInput, secretKey);

        if (!MessageDigest.isEqual(
                expectedSignature.getBytes(StandardCharsets.UTF_8),
                signatureB64.getBytes(StandardCharsets.UTF_8)
        )) {
            return Optional.empty(); // Tampered token!
        }

        // 2. Parse payload claims
        try {
            byte[] payloadBytes = Base64.getUrlDecoder().decode(payloadB64);
            JwtClaims claims = objectMapper.readValue(payloadBytes, JwtClaims.class);

            // 3. Verify token hasn't expired
            if (claims.isExpired()) {
                return Optional.empty(); // Expired token!
            }

            return Optional.of(claims);
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private String signHmacSha256(String data, String key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(rawHmac);
        } catch (Exception e) {
            throw new RuntimeException("Failed to sign HMAC-SHA256", e);
        }
    }
}
