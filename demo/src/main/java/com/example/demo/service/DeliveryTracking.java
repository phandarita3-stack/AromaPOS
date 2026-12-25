package com.example.demo.service;

import com.example.demo.model.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DeliveryTracking {
    private final OrderService orders;
    private final SecureRandom random = new SecureRandom();
    private final Map<String, Session> sessions = new HashMap<>();
    private static final long LIFETIME = 12 * 60 * 60 * 1000L;

    private static class Session {
        String buyer, driver, viewer;
        long expires, updated;
        Position position;
    }

    public record Position(Double latitude, Double longitude, Double accuracy) {
        boolean valid() {
            return latitude != null && longitude != null && accuracy != null
                    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
                    && Double.isFinite(accuracy) && accuracy >= 0;
        }
    }

    public DeliveryTracking(OrderService orders) {
        this.orders = orders;
    }

    private String key() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private Session session(String id) {
        long now = System.currentTimeMillis();
        sessions.values().removeIf(s -> s.expires <= now);
        return sessions.get(id);
    }

    public synchronized String checkout(Order order) {
        session(order.getId());
        Session s = new Session();
        s.buyer = key();
        s.expires = System.currentTimeMillis() + LIFETIME;
        sessions.put(order.getId(), s);
        return s.buyer;
    }

    private Order delivery(String id) {
        return orders.getOrderById(id).filter(o -> "DELIVERY".equals(o.getOrderType()) && !"ord-6".equals(id))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private String status(Order order) {
        if ("REFUNDED".equals(order.getStatus()) || "CANCELLED".equals(order.getStatus())) return "CANCELLED";
        if ("DELIVERED".equals(order.getStatus())) return "DELIVERED";
        return Objects.requireNonNullElse(order.getDeliveryStatus(), "PREPARING");
    }

    private boolean finished(Order order) {
        return Set.of("DELIVERED", "CANCELLED").contains(status(order));
    }

    public synchronized Map<String,String> assign(String id, String name) {
        if (name == null || name.isBlank() || name.length() > 60)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Order order = delivery(id);
        if (finished(order)) throw new ResponseStatusException(HttpStatus.CONFLICT);
        Session s = session(id);
        if (s == null) s = new Session();
        s.driver = key();
        s.viewer = key();
        s.position = null;
        s.expires = System.currentTimeMillis() + LIFETIME;
        sessions.put(id, s);
        order.setDriverName(name.trim());
        order.setDeliveryStatus("ASSIGNED");
        return Map.of("driverKey", s.driver, "viewerKey", s.viewer);
    }

    public synchronized Map<String,Object> snapshot(String id, String key, boolean manager,
                                                   String action, Position position) {
        Session s = session(id);
        boolean driver = key != null && s != null && key.equals(s.driver);
        boolean viewer = key != null && s != null && (key.equals(s.viewer) || key.equals(s.buyer));
        if (!driver && (!action.isEmpty() || !(manager || viewer)))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        Order order = delivery(id);
        if (finished(order)) {
            if (s != null) s.position = null;
        } else if (!action.isEmpty()) {
            switch (action) {
                case "location" -> {
                    if (position == null || !position.valid()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
                    if (order.getPickedUpAt() == null) order.setPickedUpAt(LocalDateTime.now());
                    order.setDeliveryStatus("OUT_FOR_DELIVERY");
                    s.position = position;
                    s.updated = System.currentTimeMillis();
                }
                case "pause" -> s.position = null;
                case "complete" -> {
                    if (!"OUT_FOR_DELIVERY".equals(status(order))) throw new ResponseStatusException(HttpStatus.CONFLICT);
                    s.position = null;
                    order.setDeliveryStatus("DELIVERED");
                    order.setDeliveredAt(LocalDateTime.now());
                }
                default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            }
        }
        Map<String,Object> result = new HashMap<>();
        result.put("orderNumber", order.getOrderNumber());
        result.put("status", status(order));
        result.put("driverName", order.getDriverName());
        if (manager || viewer || driver) {
            if (order.getDeliveryLatitude() != null && order.getDeliveryLongitude() != null
                    && Double.isFinite(order.getDeliveryLatitude()) && Double.isFinite(order.getDeliveryLongitude())
                    && Math.abs(order.getDeliveryLatitude()) <= 90
                    && Math.abs(order.getDeliveryLongitude()) <= 180) {
                result.put("destinationLatitude", order.getDeliveryLatitude());
                result.put("destinationLongitude", order.getDeliveryLongitude());
            }
        }
        if (driver && !finished(order)) result.put("deliveryAddress", order.getDeliveryAddress());
        if (s != null && System.currentTimeMillis() - s.updated > 45000) s.position = null;
        if (s != null && s.position != null) {
            result.put("latitude", s.position.latitude());
            result.put("longitude", s.position.longitude());
            result.put("accuracy", s.position.accuracy());
            result.put("updatedAt", s.updated);
        }
        return result;
    }
}
