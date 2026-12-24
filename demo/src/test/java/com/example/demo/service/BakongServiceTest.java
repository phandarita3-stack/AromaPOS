package com.example.demo.service;

import com.example.demo.config.BakongConfig;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;

class BakongServiceTest {

    @Test
    void doesNotGenerateAQrForAnInvalidAmount() {
        BakongService service = new BakongService(
                mock(BakongConfig.class),
                mock(BakongTokenRefreshService.class)
        );

        assertThrows(IllegalArgumentException.class, () -> service.generateKhqr("ORDER-1", 0, "USD"));
    }
}
