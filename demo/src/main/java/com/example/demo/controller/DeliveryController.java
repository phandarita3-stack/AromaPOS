package com.example.demo.controller;

import com.example.demo.config.JwtAuthenticationFilter;
import com.example.demo.service.DeliveryTracking;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/deliveries/{id}")
public class DeliveryController {
    private final DeliveryTracking tracking;

    public DeliveryController(DeliveryTracking tracking) {
        this.tracking = tracking;
    }

    @ModelAttribute
    public void preventCaching(HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-store");
    }

    static boolean manager(HttpServletRequest request) {
        Object role = request.getAttribute(JwtAuthenticationFilter.ATTR_ROLE);
        return "ADMIN".equals(role) || "MANAGER".equals(role);
    }

    @PostMapping("/assign")
    public Map<String,String> assign(@PathVariable String id, HttpServletRequest request,
                                     @RequestBody Map<String,String> body) {
        if (!manager(request)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return tracking.assign(id, body.get("driverName"));
    }

    @GetMapping
    public Map<String,Object> read(@PathVariable String id, HttpServletRequest request) {
        return tracking.snapshot(id, request.getHeader("X-Delivery-Key"), manager(request), "", null);
    }

    @PostMapping("/{action:location|pause|complete}")
    public Map<String,Object> update(@PathVariable String id, @PathVariable String action,
                                     @RequestHeader(value="X-Delivery-Key", required=false) String key,
                                     @RequestBody(required=false) DeliveryTracking.Position position) {
        return tracking.snapshot(id, key, false, action, position);
    }
}
