package com.example.demo.controller;

import com.example.demo.model.CheckoutRequest;
import com.example.demo.model.Order;
import com.example.demo.service.OrderService;
import com.example.demo.service.DeliveryTracking;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    private final DeliveryTracking tracking;

    public OrderController(OrderService orderService, DeliveryTracking tracking) {
        this.orderService = orderService;
        this.tracking = tracking;
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders(@RequestParam(value = "cashier", required = false) String cashier,
                                                    @RequestParam(value = "customerId", required = false) String customerId,
                                                    @RequestParam(value = "customerEmail", required = false) String customerEmail,
                                                    @RequestParam(value = "customerPhone", required = false) String customerPhone,
                                                    @RequestHeader(value = "X-Cashier-Name", required = false) String cashierHeader) {
        if ((customerId != null && !customerId.isBlank()) ||
            (customerEmail != null && !customerEmail.isBlank()) ||
            (customerPhone != null && !customerPhone.isBlank())) {
            return ResponseEntity.ok(orderService.getOrdersByCustomer(customerId, customerEmail, customerPhone));
        }
        String filterTarget = (cashier != null && !cashier.isBlank()) ? cashier : cashierHeader;
        if (filterTarget != null && !filterTarget.isBlank() && !filterTarget.equalsIgnoreCase("ALL")) {
            return ResponseEntity.ok(orderService.getOrdersByCashier(filterTarget));
        }
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable String id) {
        return orderService.getOrderById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> checkout(@RequestBody CheckoutRequest request,
                                      @RequestHeader(value = "X-Cashier-Name", required = false, defaultValue = "Liam Vance") String cashierName) {
        try {
            String resolvedCashier = (request.getCashierName() != null && !request.getCashierName().isBlank())
                    ? request.getCashierName()
                    : cashierName;
            Order order = orderService.processCheckout(request, resolvedCashier);
            var response = ResponseEntity.status(HttpStatus.CREATED);
            if ("DELIVERY".equals(order.getOrderType())) {
                response.header("Cache-Control", "no-store");
                response.header("X-Delivery-Key", tracking.checkout(order));
            }
            return response.body(order);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Order processing error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/refund")
    public ResponseEntity<?> refundOrder(@PathVariable String id, @RequestBody(required = false) Map<String, String> body) {
        try {
            String reason = body != null ? body.getOrDefault("reason", "Customer requested refund") : "Customer requested refund";
            Order order = orderService.refundOrder(id, reason);
            return ResponseEntity.ok(order);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Refund processing error: " + e.getMessage()));
        }
    }

    public static class DeliveryStatusUpdateRequest {
        private String status; // OUT_FOR_DELIVERY, DELIVERED, READY_FOR_PICKUP
        private String driverName;
        private String driverPhone;
        private String deliveryNotes;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getDriverName() { return driverName; }
        public void setDriverName(String driverName) { this.driverName = driverName; }
        public String getDriverPhone() { return driverPhone; }
        public void setDriverPhone(String driverPhone) { this.driverPhone = driverPhone; }
        public String getDeliveryNotes() { return deliveryNotes; }
        public void setDeliveryNotes(String deliveryNotes) { this.deliveryNotes = deliveryNotes; }
    }

    @PutMapping("/{id}/delivery-status")
    public ResponseEntity<?> updateDeliveryStatus(@PathVariable String id, @RequestBody DeliveryStatusUpdateRequest request, HttpServletRequest http) {
        if (!DeliveryController.manager(http)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        try {
            Order order = orderService.updateDeliveryStatus(
                    id,
                    request != null ? request.getStatus() : null,
                    request != null ? request.getDriverName() : null,
                    request != null ? request.getDriverPhone() : null,
                    request != null ? request.getDeliveryNotes() : null
            );
            return ResponseEntity.ok(order);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error updating delivery status: " + e.getMessage()));
        }
    }
}
