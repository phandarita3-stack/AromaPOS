package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Main entry point for the AromaPOS Spring Boot application.
 */
@SpringBootApplication
@EnableScheduling
public class DemoApplication {

    public static void main(String[] args) {
        configureRailwayDatabaseUrl();
        SpringApplication.run(DemoApplication.class, args);
    }

    /**
     * Normalizes Railway/Heroku-style postgres:// or postgresql:// DATABASE_URL into Spring JDBC properties.
     */
    static void configureRailwayDatabaseUrl() {
        String rawUrl = System.getenv("DATABASE_URL");
        if (rawUrl == null || rawUrl.isBlank()) {
            return;
        }
        String trimmed = rawUrl.trim();
        if (trimmed.startsWith("jdbc:postgresql://")) {
            System.setProperty("spring.datasource.url", trimmed);
            System.setProperty("spring.datasource.driver-class-name", "org.postgresql.Driver");
            return;
        }
        if (!trimmed.startsWith("postgres://") && !trimmed.startsWith("postgresql://")) {
            return;
        }
        try {
            URI uri = URI.create(trimmed);
            String host = uri.getHost();
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getPath() != null ? uri.getPath() : "";
            String query = uri.getQuery() != null && !uri.getQuery().isBlank() ? "?" + uri.getQuery() : "";
            String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + path + query;
            System.setProperty("spring.datasource.url", jdbcUrl);
            System.setProperty("spring.datasource.driver-class-name", "org.postgresql.Driver");

            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && !userInfo.isBlank()) {
                int colonIdx = userInfo.indexOf(':');
                String user = colonIdx >= 0 ? userInfo.substring(0, colonIdx) : userInfo;
                String pass = colonIdx >= 0 ? userInfo.substring(colonIdx + 1) : "";
                System.setProperty("spring.datasource.username", URLDecoder.decode(user, StandardCharsets.UTF_8));
                System.setProperty("spring.datasource.password", URLDecoder.decode(pass, StandardCharsets.UTF_8));
            }
        } catch (IllegalArgumentException ignored) {
            // Fall back to standard Spring Boot datasource configuration if URI is malformed.
        }
    }
}
