package com.example.demo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;

/**
 * Configuration properties for Bakong KHQR payments and Telegram order notifications.
 */
@Configuration
public class BakongConfig {

    private static final Logger LOG = LoggerFactory.getLogger(BakongConfig.class);

    @Value("${bakong.api.url:https://api-bakong.nbc.gov.kh}")
    private String apiUrl;

    // Mutable volatile token so BakongTokenRefreshService can rotate it live without a restart.
    @Value("${bakong.token:}")
    private volatile String token;

    @Value("${bakong.email:}")
    private String email;

    @Value("${bakong.merchant.id:sophara_len1@bkrt}")
    private String merchantId;

    @Value("${bakong.merchant.name:COFFEE POS}")
    private String merchantName;

    @Value("${bakong.merchant.city:Phnom Penh}")
    private String merchantCity;

    @Value("${bakong.acquiring.bank:Bakong}")
    private String acquiringBank;

    @Value("${telegram.enabled:true}")
    private boolean telegramEnabled;

    @Value("${telegram.bot.token:${TELEGRAM_BOT_TOKEN:}}")
    private String telegramBotToken;

    @Value("${telegram.chat.id:${TELEGRAM_CHAT_ID:}}")
    private String telegramChatId;

    public String getApiUrl() {
        return apiUrl;
    }

    public String getToken() {
        return token;
    }

    public String getEmail() {
        return email;
    }

    public String getMerchantId() {
        return merchantId;
    }

    public String getMerchantName() {
        return merchantName;
    }

    public String getMerchantCity() {
        return merchantCity;
    }

    public String getAcquiringBank() {
        return acquiringBank;
    }

    /**
     * Updates the in-memory Bakong API bearer token after a successful renewal.
     *
     * @param newToken non-blank JWT token returned by the Bakong API
     */
    public synchronized void updateToken(String newToken) {
        if (newToken == null || newToken.isBlank()) {
            throw new IllegalArgumentException("Bakong token must not be null or blank");
        }
        this.token = newToken.trim();
        LOG.info("Bakong live token updated in-memory at {}", Instant.now());
    }

    public boolean isTelegramEnabled() {
        return telegramEnabled;
    }

    public String getTelegramBotToken() {
        return telegramBotToken;
    }

    public String getTelegramChatId() {
        return telegramChatId;
    }
}
