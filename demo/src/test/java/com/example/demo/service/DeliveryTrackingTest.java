package com.example.demo.service;

import com.example.demo.model.Order;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DeliveryTrackingTest {

    @Test
    void protectedSnapshotIncludesDestinationCoordinates() {
        OrderService orderService = mock(OrderService.class);
        Order order = new Order();
        order.setId("ord-test");
        order.setOrderNumber("#ORD-TEST");
        order.setOrderType("DELIVERY");
        order.setDeliveryLatitude(11.5525);
        order.setDeliveryLongitude(104.9228);
        when(orderService.getOrderById("ord-test")).thenReturn(Optional.of(order));

        DeliveryTracking tracking = new DeliveryTracking(orderService);
        String key = tracking.checkout(order);
        Map<String, Object> snapshot = tracking.snapshot("ord-test", key, false, "", null);

        assertEquals(11.5525, snapshot.get("destinationLatitude"));
        assertEquals(104.9228, snapshot.get("destinationLongitude"));
    }

    @Test
    void unauthenticatedSnapshotCannotReadDestination() {
        OrderService orderService = mock(OrderService.class);
        Order order = new Order();
        order.setId("ord-test");
        order.setOrderNumber("#ORD-TEST");
        order.setOrderType("DELIVERY");
        order.setDeliveryLatitude(11.5525);
        order.setDeliveryLongitude(104.9228);
        when(orderService.getOrderById("ord-test")).thenReturn(Optional.of(order));

        DeliveryTracking tracking = new DeliveryTracking(orderService);
        assertThrows(ResponseStatusException.class,
                () -> tracking.snapshot("ord-test", null, false, "", null));
    }

    @Test
    void destinationOnlySnapshotBecomesLocationThenStopsAfterPause() {
        OrderService orderService = mock(OrderService.class);
        Order order = new Order();
        order.setId("ord-test");
        order.setOrderNumber("#ORD-TEST");
        order.setOrderType("DELIVERY");
        order.setDeliveryLatitude(11.5525);
        order.setDeliveryLongitude(104.9228);
        when(orderService.getOrderById("ord-test")).thenReturn(Optional.of(order));

        DeliveryTracking tracking = new DeliveryTracking(orderService);
        String buyerKey = tracking.checkout(order);
        Map<String, String> assignment = tracking.assign("ord-test", "Dara");
        String driverKey = assignment.get("driverKey");

        Map<String, Object> waiting = tracking.snapshot("ord-test", buyerKey, false, "", null);
        assertEquals(11.5525, waiting.get("destinationLatitude"));
        assertEquals(false, waiting.containsKey("latitude"));

        tracking.snapshot("ord-test", driverKey, false, "location",
                new DeliveryTracking.Position(11.5530, 104.9230, 12.0));
        Map<String, Object> live = tracking.snapshot("ord-test", buyerKey, false, "", null);
        assertEquals(11.5530, live.get("latitude"));
        assertEquals(104.9230, live.get("longitude"));

        tracking.snapshot("ord-test", driverKey, false, "pause", null);
        Map<String, Object> paused = tracking.snapshot("ord-test", buyerKey, false, "", null);
        assertEquals(false, paused.containsKey("latitude"));
        assertEquals(false, paused.containsKey("longitude"));
    }
}
