package com.example.demo.service;

import com.example.demo.model.CheckoutRequest;
import com.example.demo.model.Order;
import com.example.demo.model.OrderItem;
import com.example.demo.model.Product;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class OrderService {
    private final ProductService productService;
    private final IngredientService ingredientService;
    private final TelegramService telegramService;
    private final List<Order> orders = new CopyOnWriteArrayList<>();
    private final AtomicInteger orderSeq = new AtomicInteger(1042);

    // Register Shift Management
    private boolean storeOpen = true;
    private double startingFloat = 200.00;
    private LocalDateTime shiftStartedAt = LocalDateTime.now().minusHours(8);
    private String currentShiftCashier = "Liam Vance";

    public OrderService(ProductService productService, IngredientService ingredientService, TelegramService telegramService) {
        this.productService = productService;
        this.ingredientService = ingredientService;
        this.telegramService = telegramService;
        seedInitialOrders();
    }

    private void seedInitialOrders() {
        LocalDateTime now = LocalDateTime.now();
        Order o1 = new Order("ord-1", "#ORD-1036", List.of(
            new OrderItem("prod-1", "Artisan Pour Over", 4.75, 2, 9.50, "Oat milk on side"),
            new OrderItem("prod-9", "Flaky Almond Croissant", 4.50, 1, 4.50, "Warmed up")
        ), 14.00, 1.12, 0.0, 15.12, "CARD", 15.12, 0.0, "DINE_IN", "Liam Vance", "Emma Watson");
        o1.setBuzzerNumber("Table 04");
        o1.setCreatedAt(now.minusHours(4));
        orders.add(o1);

        Order o2 = new Order("ord-2", "#ORD-1037", List.of(
            new OrderItem("prod-5", "Nitro Cold Brew Reserve", 5.50, 2, 11.00, "Extra ice")
        ), 11.00, 0.88, 1.0, 10.88, "QR_CODE", 20.00, 9.12, "TAKEAWAY", "Liam Vance", "Alex Rivera");
        o2.setBuzzerNumber("Buzzer #08");
        o2.setCreatedAt(now.minusHours(3));
        orders.add(o2);

        Order o3 = new Order("ord-3", "#ORD-1038", List.of(
            new OrderItem("prod-2", "Velvety Flat White", 4.50, 2, 9.00, "Extra hot")
        ), 9.00, 0.72, 0.0, 9.72, "CASH", 20.00, 10.28, "DINE_IN", "Sophia Bennett", "David Miller");
        o3.setBuzzerNumber("Table 02");
        o3.setCreatedAt(now.minusHours(2));
        orders.add(o3);

        Order o4 = new Order("ord-4", "#ORD-1039", List.of(
            new OrderItem("prod-6", "Iced Brown Sugar Oat Shaken", 5.75, 3, 17.25, "Light ice")
        ), 17.25, 1.38, 0.0, 18.63, "CARD", 18.63, 0.0, "TAKEAWAY", "Marcus Thorne", "Alex Rivera");
        o4.setBuzzerNumber("Buzzer #14");
        o4.setCreatedAt(now.minusMinutes(45));
        orders.add(o4);

        Order o5 = new Order("ord-5", "#ORD-1040", List.of(
            new OrderItem("prod-3", "Caramel Brûlée Macchiato", 5.25, 1, 5.25, "Extra drizzle"),
            new OrderItem("prod-9", "Flaky Almond Croissant", 4.50, 1, 4.50, "Warmed up")
        ), 9.75, 0.78, 0.0, 10.53, "QR_CODE", 10.53, 0.0, "DINE_IN", "Chloe Chen", "Michael Scott");
        o5.setBuzzerNumber("VIP 01");
        o5.setCreatedAt(now.minusMinutes(20));
        orders.add(o5);

        // Seed Authentic Online Store orders
        Order o6 = new Order("ord-6", "#ORD-1041", List.of(
            new OrderItem("prod-latte-vanilla", "Latte (with Vanilla)", 4.25, 2, 8.50, "Less sweet 50%"),
            new OrderItem("prod-butter-croissant", "Normandy Butter Croissant", 3.75, 2, 7.50, "Freshly baked")
        ), 16.00, 1.28, 0.0, 17.28, "BAKONG_KHQR", 17.28, 0.0, "DELIVERY", "Online Store", "Phara");
        o6.setChannel("ONLINE_ECOMMERCE");
        o6.setCustomerId("cust-phara-1");
        o6.setCustomerEmail("phara@example.com");
        o6.setCustomerPhone("096 927 6538");
        o6.setDeliveryAddress("#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh");
        o6.setNotes("Online Store (Phnom Penh Delivery)");
        o6.setCreatedAt(now.minusMinutes(12));
        orders.add(o6);

        Order o7 = new Order("ord-7", "#ORD-1042", List.of(
            new OrderItem("prod-thnol", "Iced Thnol Coffee (Aroma Signature)", 2.25, 2, 4.50, "Normal ice, condensed milk"),
            new OrderItem("prod-pain-chocolat", "Pain au Chocolat", 4.25, 1, 4.25, "Warm up")
        ), 8.75, 0.70, 0.0, 9.45, "BAKONG_KHQR", 9.45, 0.0, "PICKUP", "Online Store", "Sophea Kem");
        o7.setChannel("ONLINE_ECOMMERCE");
        o7.setCustomerId("cust-sophea-1");
        o7.setCustomerEmail("sophea@example.com");
        o7.setCustomerPhone("012 888 999");
        o7.setDeliveryAddress("Pickup at Aroma Coffee Roastery BKK1");
        o7.setNotes("Online Store (Store Pickup)");
        o7.setCreatedAt(now.minusMinutes(5));
        orders.add(o7);
    }

    private boolean isValidLatitude(Double latitude) {
        return latitude != null && latitude >= -90.0 && latitude <= 90.0;
    }

    private boolean isValidLongitude(Double longitude) {
        return longitude != null && longitude >= -180.0 && longitude <= 180.0;
    }

    public synchronized Order processCheckout(CheckoutRequest request, String cashierName) {
        boolean isOnlineOrder = "ONLINE_ECOMMERCE".equalsIgnoreCase(request.getChannel())
                || "DELIVERY".equalsIgnoreCase(request.getOrderType())
                || "Online Store".equalsIgnoreCase(cashierName)
                || (request.getNotes() != null && request.getNotes().contains("Online Store"));

        if (!storeOpen && !isOnlineOrder) {
            throw new IllegalStateException("Store is currently closed. Please open the store / register shift before making sales.");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cart cannot be empty");
        }
        if (isOnlineOrder && "DELIVERY".equalsIgnoreCase(request.getOrderType())) {
            if (request.getDeliveryLatitude() == null || request.getDeliveryLongitude() == null) {
                throw new IllegalArgumentException("A confirmed delivery pin is required");
            }
            if (!isValidLatitude(request.getDeliveryLatitude()) || !isValidLongitude(request.getDeliveryLongitude())) {
                throw new IllegalArgumentException("Invalid delivery coordinates");
            }
        }

        // Validate stock and ingredients
        for (OrderItem item : request.getItems()) {
            Optional<Product> pOpt = productService.getProductById(item.getProductId());
            if (pOpt.isEmpty()) {
                throw new IllegalArgumentException("Product not found: " + item.getProductName());
            }
            Product prod = pOpt.get();
            if (prod.getStock() < item.getQuantity()) {
                throw new IllegalStateException("Insufficient stock for: " + item.getProductName());
            }
            if (!ingredientService.hasSufficientStock(prod.getRecipe(), item.getQuantity())) {
                String missing = ingredientService.getDepletedIngredientName(prod.getRecipe());
                throw new IllegalStateException("Cannot prepare " + item.getProductName() + " - Out of " + missing);
            }
        }

        // Deduct product stock AND raw recipe ingredients
        for (OrderItem item : request.getItems()) {
            productService.deductStock(item.getProductId(), item.getQuantity());
            productService.getProductById(item.getProductId())
                .ifPresent(p -> ingredientService.deductForRecipe(p.getRecipe(), item.getQuantity()));
        }

        // Calculate totals
        double subtotal = 0.0;
        for (OrderItem item : request.getItems()) {
            double lineTotal = Math.round(item.getUnitPrice() * item.getQuantity() * 100.0) / 100.0;
            item.setSubtotal(lineTotal);
            subtotal += lineTotal;
        }

        double discount = request.getDiscount() > 0 ? request.getDiscount() : 0.0;
        double deliveryFee = isOnlineOrder ? Math.max(0.0, request.getDeliveryFee()) : 0.0;
        double tax = isOnlineOrder ? 0.0 : Math.round((subtotal - discount) * 0.08 * 100.0) / 100.0;
        if (tax < 0) tax = 0;
        double total = Math.max(0.0, Math.round((subtotal - discount + deliveryFee + tax) * 100.0) / 100.0);

        double amountPaid = request.getAmountPaid() >= total ? request.getAmountPaid() : total;
        double change = Math.round((amountPaid - total) * 100.0) / 100.0;

        String id = "ord-" + System.currentTimeMillis();
        String orderNumber = "#ORD-" + orderSeq.incrementAndGet();

        Order order = new Order(
            id,
            orderNumber,
            request.getItems(),
            subtotal,
            tax,
            discount,
            total,
            request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH",
            amountPaid,
            change,
            request.getOrderType() != null ? request.getOrderType() : "DINE_IN",
            cashierName != null ? cashierName : currentShiftCashier,
            request.getCustomerName() != null && !request.getCustomerName().isBlank() ? request.getCustomerName() : "Walk-in Guest"
        );

        if (request.getCustomerPhone() != null) {
            order.setCustomerPhone(request.getCustomerPhone());
        }
        if (request.getCustomerId() != null) {
            order.setCustomerId(request.getCustomerId());
        }
        if (request.getCustomerEmail() != null) {
            order.setCustomerEmail(request.getCustomerEmail());
        }
        if (request.getChannel() != null) {
            order.setChannel(request.getChannel());
        }
        if (request.getDeliveryAddress() != null) {
            order.setDeliveryAddress(request.getDeliveryAddress());
        }
        if ("DELIVERY".equalsIgnoreCase(request.getOrderType())) {
            order.setDeliveryLatitude(request.getDeliveryLatitude());
            order.setDeliveryLongitude(request.getDeliveryLongitude());
        }
        if (request.getNotes() != null) {
            order.setNotes(request.getNotes());
        }
        if (request.getBuzzerNumber() != null) {
            order.setBuzzerNumber(request.getBuzzerNumber());
        }
        order.setLoyaltyPointsUsed(request.getLoyaltyPointsUsed());
        order.setLoyaltyPointsEarned(request.getLoyaltyPointsEarned());
        order.setDeliveryFee(deliveryFee);

        if ("DELIVERY".equals(order.getOrderType())) order.setDeliveryStatus("PREPARING");
        orders.add(0, order);

        // Send instant real-time Telegram sales notification
        telegramService.sendOrderPaidNotification(order);

        return order;
    }

    public List<Order> getAllOrders() {
        return orders;
    }

    public List<Order> getOrdersByCashier(String cashierName) {
        if (cashierName == null || cashierName.isBlank() || "ALL".equalsIgnoreCase(cashierName)) {
            return orders;
        }
        String target = cashierName.trim().toLowerCase();
        return orders.stream()
                .filter(o -> o.getCashierName() != null && o.getCashierName().trim().toLowerCase().equals(target))
                .toList();
    }

    public List<Order> getOrdersByCustomer(String customerId, String customerEmail, String customerPhone) {
        String cleanPhone = customerPhone != null ? customerPhone.replaceAll("[^0-9]", "") : "";
        String cleanEmail = customerEmail != null ? customerEmail.trim().toLowerCase() : "";
        String cleanId = customerId != null ? customerId.trim() : "";

        return orders.stream().filter(o -> {
            boolean idMatch = !cleanId.isBlank() && o.getCustomerId() != null && cleanId.equalsIgnoreCase(o.getCustomerId().trim());
            boolean emailMatch = !cleanEmail.isBlank() && o.getCustomerEmail() != null && cleanEmail.equalsIgnoreCase(o.getCustomerEmail().trim());
            String oPhone = o.getCustomerPhone() != null ? o.getCustomerPhone().replaceAll("[^0-9]", "") : "";
            boolean phoneMatch = !cleanPhone.isBlank() && !oPhone.isBlank() && cleanPhone.length() >= 8 && oPhone.length() >= 8 &&
                    cleanPhone.substring(cleanPhone.length() - 8).equals(oPhone.substring(oPhone.length() - 8));
            return idMatch || emailMatch || phoneMatch;
        }).toList();
    }

    public Optional<Order> getOrderById(String id) {
        return orders.stream().filter(o -> o.getId().equals(id) || o.getOrderNumber().equalsIgnoreCase(id)).findFirst();
    }

    public synchronized Order refundOrder(String id, String reason) {
        Optional<Order> oOpt = getOrderById(id);
        if (oOpt.isEmpty()) {
            throw new IllegalArgumentException("Order not found: " + id);
        }
        Order order = oOpt.get();
        if ("REFUNDED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalStateException("Order is already refunded");
        }
        order.setStatus("REFUNDED");
        
        // Restock products and raw ingredients
        if (order.getItems() != null) {
            for (OrderItem item : order.getItems()) {
                productService.updateStock(item.getProductId(), item.getQuantity());
            }
        }

        // Send instant Telegram refund notification
        telegramService.sendOrderRefundNotification(order, reason);

        return order;
    }

    public synchronized Order updateDeliveryStatus(String id, String newStatus, String driverName, String driverPhone, String deliveryNotes) {
        Optional<Order> oOpt = getOrderById(id);
        if (oOpt.isEmpty()) {
            throw new IllegalArgumentException("Order not found: " + id);
        }
        Order order = oOpt.get();
        if (newStatus != null && !newStatus.isBlank()) {
            order.setStatus(newStatus.toUpperCase());
            order.setDeliveryStatus(newStatus.toUpperCase());
        }
        if (driverName != null && !driverName.isBlank()) {
            order.setDriverName(driverName.trim());
        }
        if (driverPhone != null && !driverPhone.isBlank()) {
            order.setDriverPhone(driverPhone.trim());
        }
        if (deliveryNotes != null && !deliveryNotes.isBlank()) {
            order.setDeliveryNotes(deliveryNotes.trim());
        }

        if ("OUT_FOR_DELIVERY".equalsIgnoreCase(newStatus)) {
            order.setPickedUpAt(LocalDateTime.now());
            if (telegramService != null) {
                String msg = "🛵 <b>Aroma Express: Order Out for Delivery</b>\n\n"
                        + "📦 <b>Order:</b> <code>" + order.getOrderNumber() + "</code> ($" + String.format(java.util.Locale.US, "%.2f", order.getTotal()) + ")\n"
                        + "👤 <b>Customer:</b> " + (order.getCustomerName() != null ? order.getCustomerName() : "Guest") + "\n"
                        + "📱 <b>Phone:</b> <code>" + (order.getCustomerPhone() != null ? order.getCustomerPhone() : "N/A") + "</code>\n"
                        + "📍 <b>Drop-Off:</b> " + (order.getDeliveryAddress() != null ? order.getDeliveryAddress() : "Phnom Penh") + "\n"
                        + "🏍️ <b>Rider:</b> " + (order.getDriverName() != null ? order.getDriverName() : "Express Courier") + " (" + (order.getDriverPhone() != null ? order.getDriverPhone() : "") + ")\n"
                        + "⏳ <b>Status:</b> On the way to customer!";
                telegramService.sendMessage(msg);
            }
        } else if ("DELIVERED".equalsIgnoreCase(newStatus)) {
            order.setDeliveredAt(LocalDateTime.now());
            if (telegramService != null) {
                String msg = "✅ <b>Aroma Express: Order Successfully Delivered</b>\n\n"
                        + "📦 <b>Order:</b> <code>" + order.getOrderNumber() + "</code>\n"
                        + "👤 <b>Customer:</b> " + (order.getCustomerName() != null ? order.getCustomerName() : "Customer") + "\n"
                        + "🏍️ <b>Delivered by:</b> " + (order.getDriverName() != null ? order.getDriverName() : "Express Courier") + "\n"
                        + "💵 <b>Payment:</b> " + (order.getPaymentMethod() != null ? order.getPaymentMethod() : "PAID") + " ($" + String.format(java.util.Locale.US, "%.2f", order.getTotal()) + ")\n"
                        + "🎉 <b>Delivered at:</b> " + LocalDateTime.now().toLocalTime().toString().substring(0, 5);
                telegramService.sendMessage(msg);
            }
        }

        return order;
    }

    // Z-Report / Shift Calculations
    public Map<String, Object> generateZReport(double physicalCashCount) {
        double cashSales = orders.stream()
                .filter(o -> "CASH".equalsIgnoreCase(o.getPaymentMethod()))
                .mapToDouble(Order::getTotal)
                .sum();
        double cardSales = orders.stream()
                .filter(o -> "CARD".equalsIgnoreCase(o.getPaymentMethod()))
                .mapToDouble(Order::getTotal)
                .sum();
        double qrSales = orders.stream()
                .filter(o -> "QR_CODE".equalsIgnoreCase(o.getPaymentMethod()) || "KHQR".equalsIgnoreCase(o.getPaymentMethod()))
                .mapToDouble(Order::getTotal)
                .sum();
        double totalGrossSales = orders.stream().mapToDouble(Order::getTotal).sum();
        double refunds = 0.0;

        double expectedCash = Math.round((startingFloat + cashSales - refunds) * 100.0) / 100.0;
        double variance = Math.round((physicalCashCount - expectedCash) * 100.0) / 100.0;

        Map<String, Object> report = new HashMap<>();
        report.put("reportNumber", "Z-REP-" + System.currentTimeMillis());
        report.put("shiftStartedAt", shiftStartedAt.toString());
        report.put("shiftClosedAt", LocalDateTime.now().toString());
        report.put("operator", currentShiftCashier);
        report.put("startingFloat", startingFloat);
        report.put("cashSales", Math.round(cashSales * 100.0) / 100.0);
        report.put("cardSales", Math.round(cardSales * 100.0) / 100.0);
        report.put("qrSales", Math.round(qrSales * 100.0) / 100.0);
        report.put("totalGrossSales", Math.round(totalGrossSales * 100.0) / 100.0);
        report.put("refunds", refunds);
        report.put("expectedCash", expectedCash);
        report.put("physicalCashCount", Math.round(physicalCashCount * 100.0) / 100.0);
        report.put("variance", variance);
        report.put("status", variance == 0 ? "BALANCED" : (variance > 0 ? "OVERAGE" : "SHORTAGE"));
        report.put("totalTickets", orders.size());

        // Send instant Telegram Z-Report shift closure summary
        telegramService.sendZReportNotification(currentShiftCashier, totalGrossSales, cashSales, qrSales, orders.size(), variance);

        return report;
    }

    public void setCurrentShiftCashier(String cashierName) {
        this.currentShiftCashier = cashierName;
    }

    public String getCurrentShiftCashier() {
        return this.currentShiftCashier;
    }

    public void setStartingFloat(double startingFloat) {
        this.startingFloat = startingFloat;
    }

    public double getStartingFloat() {
        return this.startingFloat;
    }

    public boolean isStoreOpen() {
        return this.storeOpen;
    }

    public void setStoreOpen(boolean storeOpen) {
        this.storeOpen = storeOpen;
    }
}
