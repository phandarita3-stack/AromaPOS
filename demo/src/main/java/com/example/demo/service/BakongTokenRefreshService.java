package com.example.demo.service;

import com.example.demo.config.BakongConfig;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * BakongTokenRefreshService
 *
 * Automatically refreshes the Bakong NBC Open API Bearer token before it expires.
 *
 * Strategy:
 *  1. On startup and every hour, decode the JWT `exp` claim.
 *  2. If the token expires within 7 days, call POST /v1/renew_token with the
 *     registered email to get a fresh token.
 *  3. The new token is set live in-memory via BakongConfig.updateToken() — no
 *     restart required.
 *  4. When BakongService receives a 401/4xx "Unauthorized / Token expired"
 *     response, it calls renewNow() to do an immediate refresh and retries.
 */
@Service
@EnableScheduling
public class BakongTokenRefreshService {

    private final BakongConfig bakongConfig;
    private final HttpClient  httpClient;
    private final ObjectMapper objectMapper;

    // 7 days in seconds — start renewing well before the actual expiry
    private static final long RENEW_THRESHOLD_SECONDS = 7L * 24 * 60 * 60;

    public BakongTokenRefreshService(BakongConfig bakongConfig) {
        this.bakongConfig  = bakongConfig;
        this.httpClient    = HttpClient.newBuilder().build();
        this.objectMapper  = new ObjectMapper();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PROACTIVE SCHEDULED CHECK  — runs every hour (3_600_000 ms)
    // ─────────────────────────────────────────────────────────────────────────
    @Scheduled(fixedRate = 3_600_000, initialDelay = 60_000)
    public void scheduledTokenCheck() {
        try {
            long expiresIn = getTokenExpiresInSeconds(bakongConfig.getToken());
            System.out.printf("[BakongTokenRefresh] Token expires in %d seconds (%.1f days)%n",
                    expiresIn, expiresIn / 86400.0);

            if (expiresIn < RENEW_THRESHOLD_SECONDS) {
                System.out.println("[BakongTokenRefresh] ⚠️  Token expiring soon — triggering auto-renewal...");
                renewNow();
            }
        } catch (Exception e) {
            System.err.println("[BakongTokenRefresh] Scheduled check error: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // IMMEDIATE RENEWAL  — called by BakongService on 401/token-expired error
    // ─────────────────────────────────────────────────────────────────────────
    public synchronized boolean renewNow() {
        String email = bakongConfig.getEmail();
        if (email == null || email.isBlank()) {
            System.err.println("[BakongTokenRefresh] ❌ bakong.email is not configured — cannot auto-renew.");
            return false;
        }

        try {
            String url = bakongConfig.getApiUrl() + "/v1/renew_token";

            Map<String, String> body = new HashMap<>();
            body.put("email", email.trim());
            String jsonPayload = objectMapper.writeValueAsString(body);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpResponse<String> response = httpClient.send(request,
                    HttpResponse.BodyHandlers.ofString());

            System.out.println("[BakongTokenRefresh] POST " + url +
                    " → HTTP " + response.statusCode());
            System.out.println("[BakongTokenRefresh] Response: " + response.body());

            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                int responseCode = root.path("responseCode").asInt(-1);

                if (responseCode == 0) {
                    // Response: {"responseCode":0,"data":{"token":"eyJ..."}}
                    String newToken = root.path("data").path("token").asText(null);
                    if (newToken != null && !newToken.isBlank()) {
                        bakongConfig.updateToken(newToken);
                        System.out.println("[BakongTokenRefresh] ✅ Token renewed successfully. " +
                                "New expiry: " + tokenExpiryDisplay(newToken));
                        return true;
                    } else {
                        // Some NBC API versions return success but send the token to email
                        System.out.println("[BakongTokenRefresh] ℹ️  NBC sent renewal email to " + email +
                                " — update bakong.token in application.properties after receiving the email.");
                        return false;
                    }
                } else {
                    String msg = root.path("responseMessage").asText("unknown error");
                    System.err.println("[BakongTokenRefresh] ❌ renewToken failed: [" + responseCode + "] " + msg);
                    return false;
                }
            } else {
                System.err.println("[BakongTokenRefresh] ❌ HTTP " + response.statusCode() +
                        " from /v1/renew_token: " + response.body());
                return false;
            }
        } catch (Exception e) {
            System.err.println("[BakongTokenRefresh] ❌ Exception during renewal: " + e.getMessage());
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // STATUS INTROSPECTION  — returns token status map for admin endpoint
    // ─────────────────────────────────────────────────────────────────────────
    public Map<String, Object> getTokenStatus() {
        Map<String, Object> status = new HashMap<>();
        try {
            String token = bakongConfig.getToken();
            long expiresIn = getTokenExpiresInSeconds(token);
            long exp        = getTokenExpClaim(token);

            status.put("valid",        expiresIn > 0);
            status.put("expiresAt",    Instant.ofEpochSecond(exp).toString());
            status.put("expiresInSec", expiresIn);
            status.put("expiresInDays", Math.round(expiresIn / 86400.0 * 10.0) / 10.0);
            status.put("willAutoRenew", expiresIn < RENEW_THRESHOLD_SECONDS);
            status.put("emailConfigured", bakongConfig.getEmail() != null && !bakongConfig.getEmail().isBlank());
        } catch (Exception e) {
            status.put("valid",  false);
            status.put("error",  e.getMessage());
        }
        return status;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // JWT HELPERS
    // ─────────────────────────────────────────────────────────────────────────
    private long getTokenExpClaim(String jwt) throws Exception {
        String[] parts = jwt.split("\\.");
        if (parts.length < 2) throw new IllegalArgumentException("Not a valid JWT");
        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
        JsonNode payload   = objectMapper.readTree(payloadJson);
        return payload.path("exp").asLong(0);
    }

    private long getTokenExpiresInSeconds(String jwt) {
        try {
            long exp  = getTokenExpClaim(jwt);
            long now  = Instant.now().getEpochSecond();
            return exp - now;
        } catch (Exception e) {
            return -1;
        }
    }

    private String tokenExpiryDisplay(String jwt) {
        try {
            long exp = getTokenExpClaim(jwt);
            return Instant.ofEpochSecond(exp).toString();
        } catch (Exception e) {
            return "unknown";
        }
    }
}
