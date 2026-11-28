package com.example.demo.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Intelligent Rate Limiter & Brute-Force Shield
 * Tracks failed login attempts per client IP and targeted identity.
 * Automatically blocks brute-force bots and sends instant Telegram security alerts.
 */
@Service
public class RateLimiterService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long WINDOW_SECONDS = 60; // 1-minute sliding window
    private static final long BLOCK_DURATION_SECONDS = 60; // 60 seconds cool-down

    private final TelegramService telegramService;

    // Track attempts per IP
    private final Map<String, AttemptTracker> ipTrackers = new ConcurrentHashMap<>();

    public RateLimiterService(TelegramService telegramService) {
        this.telegramService = telegramService;
    }

    private static class AttemptTracker {
        int failedCount = 0;
        long firstAttemptEpoch = 0;
        long blockedUntilEpoch = 0;
        boolean alertSent = false;
    }

    /**
     * Checks if the given client IP is currently blocked due to repeated failures.
     */
    public boolean isBlocked(String ipAddress) {
        if (ipAddress == null || ipAddress.isBlank()) return false;
        AttemptTracker tracker = ipTrackers.get(ipAddress.trim());
        if (tracker == null) return false;

        long now = Instant.now().getEpochSecond();
        if (tracker.blockedUntilEpoch > now) {
            return true;
        }

        // Window expired, reset tracker
        if (tracker.firstAttemptEpoch > 0 && now - tracker.firstAttemptEpoch > WINDOW_SECONDS) {
            ipTrackers.remove(ipAddress.trim());
            return false;
        }

        return false;
    }

    /**
     * Records a failed login attempt and determines whether to trigger a block or security alert.
     */
    public void recordFailedAttempt(String ipAddress, String targetIdentity, String deviceInfo) {
        if (ipAddress == null || ipAddress.isBlank()) return;
        String ip = ipAddress.trim();
        long now = Instant.now().getEpochSecond();

        AttemptTracker tracker = ipTrackers.computeIfAbsent(ip, k -> {
            AttemptTracker t = new AttemptTracker();
            t.firstAttemptEpoch = now;
            return t;
        });

        // Reset if window elapsed
        if (now - tracker.firstAttemptEpoch > WINDOW_SECONDS) {
            tracker.failedCount = 0;
            tracker.firstAttemptEpoch = now;
            tracker.alertSent = false;
        }

        tracker.failedCount++;

        // If 5 or more failures: block the IP
        if (tracker.failedCount >= MAX_FAILED_ATTEMPTS) {
            tracker.blockedUntilEpoch = now + BLOCK_DURATION_SECONDS;
        }

        // If 3 failures target an administrative / sensitive account: send Telegram alert
        if (tracker.failedCount >= 3 && !tracker.alertSent) {
            tracker.alertSent = true;
            sendBruteForceAlert(ip, targetIdentity, deviceInfo, tracker.failedCount);
        }
    }

    /**
     * Clears failed attempt tracking upon successful authentication.
     */
    public void recordSuccess(String ipAddress) {
        if (ipAddress != null) {
            ipTrackers.remove(ipAddress.trim());
        }
    }

    public int getRemainingSecondsBlocked(String ipAddress) {
        if (ipAddress == null) return 0;
        AttemptTracker tracker = ipTrackers.get(ipAddress.trim());
        if (tracker == null) return 0;
        long diff = tracker.blockedUntilEpoch - Instant.now().getEpochSecond();
        return (int) Math.max(0, diff);
    }

    private void sendBruteForceAlert(String ip, String targetIdentity, String deviceInfo, int attempts) {
        String msg = "🚨 <b>SECURITY ALERT: Potential Brute Force Detected</b>\n" +
                "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                "⚠️ <b>Consecutive Failed Attempts:</b> " + attempts + "\n" +
                "🎯 <b>Target Identity:</b> <code>" + (targetIdentity != null ? targetIdentity : "Unknown") + "</code>\n" +
                "🌐 <b>Client IP:</b> <code>" + ip + "</code>\n" +
                "📱 <b>Device:</b> " + (deviceInfo != null ? deviceInfo : "POS Station") + "\n" +
                "🛡️ <b>Action:</b> Rate limiter engaged (temporary IP block enforced)\n" +
                "⏰ <b>Timestamp:</b> " + java.time.LocalDateTime.now() + " • COFFEE POS SECURITY";

        telegramService.sendMessage(msg);
    }
}
