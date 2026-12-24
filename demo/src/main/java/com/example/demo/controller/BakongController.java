package com.example.demo.controller;

import com.example.demo.config.BakongConfig;
import com.example.demo.service.BakongService;
import com.example.demo.service.BakongTokenRefreshService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bakong")
public class BakongController {

    private final BakongService bakongService;
    private final BakongConfig bakongConfig;
    private final BakongTokenRefreshService tokenRefreshService;

    public BakongController(BakongService bakongService,
                            BakongConfig bakongConfig,
                            BakongTokenRefreshService tokenRefreshService) {
        this.bakongService       = bakongService;
        this.bakongConfig        = bakongConfig;
        this.tokenRefreshService = tokenRefreshService;
    }

    @GetMapping("/config")
    public ResponseEntity<?> getConfig() {
        return ResponseEntity.ok(Map.of(
                "merchantId",      bakongConfig.getMerchantId(),
                "merchantName",    bakongConfig.getMerchantName(),
                "merchantCity",    bakongConfig.getMerchantCity(),
                "acquiringBank",   bakongConfig.getAcquiringBank(),
                "telegramEnabled", bakongConfig.isTelegramEnabled()
        ));
    }

    @PostMapping("/generate-qr")
    public ResponseEntity<?> generateQr(@RequestBody Map<String, Object> body) {
        String billNumber = String.valueOf(body.getOrDefault("billNumber", "ORD-" + System.currentTimeMillis() % 10000));
        double amount = parseAmount(body.get("amount"));
        String currency = String.valueOf(body.getOrDefault("currency", "USD"));
        try {
            return ResponseEntity.ok(bakongService.generateKhqr(billNumber, amount, currency));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            System.err.println("[BakongController] QR generation error: " + e.getMessage());
            String message = e.getMessage() != null ? e.getMessage() : "Bakong QR generation failed";
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("success", false, "message", message));
        }
    }

    private double parseAmount(Object rawAmount) {
        if (rawAmount instanceof Number num) {
            return num.doubleValue();
        }
        if (rawAmount instanceof String str) {
            try {
                return Double.parseDouble(str);
            } catch (NumberFormatException ignored) {
                return 0.0;
            }
        }
        return 0.0;
    }

    @PostMapping("/check-payment")
    public ResponseEntity<?> checkPayment(@RequestBody Map<String, String> body) {
        String md5 = body.get("md5");
        Map<String, Object> result = bakongService.checkTransactionByMd5(md5);
        return ResponseEntity.ok(result);
    }

    // ─── Token Management Endpoints ───────────────────────────────────────────

    /**
     * GET /api/bakong/token-status
     * Returns the current token expiry info. No sensitive token value is exposed.
     */
    @GetMapping("/token-status")
    public ResponseEntity<?> tokenStatus() {
        return ResponseEntity.ok(tokenRefreshService.getTokenStatus());
    }

    /**
     * POST /api/bakong/renew-token
     * Manually triggers an immediate token renewal using the configured email.
     * Response: {"success": true, "message": "..."} or {"success": false, "message": "..."}
     */
    @PostMapping("/renew-token")
    public ResponseEntity<?> renewToken() {
        boolean success = tokenRefreshService.renewNow();
        String message = success
                ? "Bakong token renewed successfully. New token is live."
                : "Token renewal attempted. If NBC emailed you, update bakong.token in application.properties.";
        return ResponseEntity.ok(Map.of(
                "success", success,
                "message", message,
                "tokenStatus", tokenRefreshService.getTokenStatus()
        ));
    }
}
