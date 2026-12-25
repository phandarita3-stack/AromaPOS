package com.example.demo.service;

import com.example.demo.model.CheckoutRequest;
import com.example.demo.model.Order;
import com.example.demo.model.OrderItem;
import com.example.demo.model.Product;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OrderServiceTest {

    @Test
    void onlineDeliveryRequiresConfirmedCoordinates() {
        ProductService productService = mock(ProductService.class);
        IngredientService ingredientService = mock(IngredientService.class);
        TelegramService telegramService = mock(TelegramService.class);

        CheckoutRequest request = new CheckoutRequest();
        request.setItems(List.of(new OrderItem("prod-1", "Coffee", 4.00, 1, 4.00, "")));
        request.setChannel("ONLINE_ECOMMERCE");
        request.setOrderType("DELIVERY");

        assertThrows(IllegalArgumentException.class,
                () -> new OrderService(productService, ingredientService, telegramService)
                        .processCheckout(request, "Online Store"));
    }

    @Test
    void onlineCheckoutStoresTheSameTotalAsTheCustomerPays() {
        ProductService productService = mock(ProductService.class);
        IngredientService ingredientService = mock(IngredientService.class);
        TelegramService telegramService = mock(TelegramService.class);
        Product product = new Product("prod-1", "Coffee", "Coffee", 4.00, 10, "", "", "SKU-1");
        when(productService.getProductById("prod-1")).thenReturn(Optional.of(product));
        when(ingredientService.hasSufficientStock(anyList(), anyInt())).thenReturn(true);

        CheckoutRequest request = new CheckoutRequest();
        request.setItems(List.of(new OrderItem("prod-1", "Coffee", 4.00, 2, 8.00, "")));
        request.setChannel("ONLINE_ECOMMERCE");
        request.setOrderType("DELIVERY");
        request.setDiscount(1.00);
        request.setDeliveryFee(1.50);
        request.setAmountPaid(8.50);
        request.setDeliveryAddress("#45, Street 288, Phnom Penh");
        request.setDeliveryLatitude(11.5525);
        request.setDeliveryLongitude(104.9228);

        Order order = new OrderService(productService, ingredientService, telegramService)
                .processCheckout(request, "Online Store");

        assertEquals(8.00, order.getSubtotal(), 0.001);
        assertEquals(0.00, order.getTax(), 0.001);
        assertEquals(1.50, order.getDeliveryFee(), 0.001);
        assertEquals(8.50, order.getTotal(), 0.001);
        assertEquals(8.50, order.getAmountPaid(), 0.001);
        assertEquals("#45, Street 288, Phnom Penh", order.getDeliveryAddress());
        assertEquals(11.5525, order.getDeliveryLatitude(), 0.000001);
        assertEquals(104.9228, order.getDeliveryLongitude(), 0.000001);
    }

    @Test
    void posCheckoutKeepsExistingTaxCalculation() {
        ProductService productService = mock(ProductService.class);
        IngredientService ingredientService = mock(IngredientService.class);
        TelegramService telegramService = mock(TelegramService.class);
        Product product = new Product("prod-1", "Coffee", "Coffee", 4.00, 10, "", "", "SKU-1");
        when(productService.getProductById("prod-1")).thenReturn(Optional.of(product));
        when(ingredientService.hasSufficientStock(anyList(), anyInt())).thenReturn(true);

        CheckoutRequest request = new CheckoutRequest();
        request.setItems(List.of(new OrderItem("prod-1", "Coffee", 4.00, 2, 8.00, "")));
        request.setOrderType("TAKEAWAY");
        request.setDiscount(1.00);

        Order order = new OrderService(productService, ingredientService, telegramService)
                .processCheckout(request, "Cashier");

        assertEquals(0.56, order.getTax(), 0.001);
        assertEquals(7.56, order.getTotal(), 0.001);
        assertEquals(0.00, order.getDeliveryFee(), 0.001);
    }
}
