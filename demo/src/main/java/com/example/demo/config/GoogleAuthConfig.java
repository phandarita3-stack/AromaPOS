package com.example.demo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for Google OAuth 2.0 integration.
 */
@Configuration
public class GoogleAuthConfig {

    @Value("${google.client.id:}")
    private String clientId;

    @Value("${google.client.secret:}")
    private String clientSecret;

    public String getClientId() {
        return normalize(clientId);
    }

    public String getClientSecret() {
        return normalize(clientSecret);
    }

    private static String normalize(String value) {
        return value != null ? value.trim() : "";
    }
}
