package com.example.demo.controller;

import com.example.demo.config.BakongConfig;
import com.example.demo.service.BakongService;
import com.example.demo.service.BakongTokenRefreshService;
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
        String billNumber = (String) body.getOrDefault("billNumber", "ORD-" + System.currentTimeMillis() % 10000);
        double amount = 0.0;
        if (body.get("amount") instanceof Number) {
            amount = ((Number) body.get("amount")).doubleValue();
        } else if (body.get("amount") instanceof String) {
            try {
                amount = Double.parseDouble((String) body.get("amount"));
            } catch (Exception ignored) {}
        }

        String currency = (String) body.getOrDefault("currency", "USD");

        Map<String, Object> qrData = bakongService.generateKhqr(billNumber, amount, currency);
        return ResponseEntity.ok(qrData);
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
        if (success) {
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Bakong token renewed successfully. New token is live.",
                    "tokenStatus", tokenRefreshService.getTokenStatus()
            ));
        } else {
            return ResponseEntity.ok(Map.of(
                    "success", false,
                    "message", "Token renewal attempted. If NBC emailed you, update bakong.token in application.properties.",
                    "tokenStatus", tokenRefreshService.getTokenStatus()
            ));
        }
    }
}
