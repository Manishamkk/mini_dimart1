package com.minidmart;

import com.minidmart.model.*;
import com.minidmart.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

public class MiniDmartApplicationTests {

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final JwtService jwtService = new JwtService("a-super-secure-secret-key-that-is-at-least-32-bytes-long");

    @Test
    void testPasswordHashing() {
        String rawPassword = "password123";
        String encoded = passwordEncoder.encode(rawPassword);
        assertTrue(passwordEncoder.matches(rawPassword, encoded));
        assertFalse(passwordEncoder.matches("wrongPassword", encoded));
    }

    @Test
    void testJwtCreationAndValidation() {
        String email = "customer@dmart.local";
        String role = "CUSTOMER";
        String token = jwtService.create(email, role);
        assertNotNull(token);
        assertEquals(email, jwtService.email(token));
        assertEquals(role, jwtService.role(token));
    }

    @Test
    void testOrderAndItemTotals() {
        Product p1 = new Product();
        p1.setId(1L);
        p1.setName("Fresh Milk");
        p1.setPrice(new BigDecimal("64.00"));
        p1.setStock(20);

        Product p2 = new Product();
        p2.setId(2L);
        p2.setName("Alphonso Mangoes");
        p2.setPrice(new BigDecimal("249.00"));
        p2.setStock(10);

        CustomerOrder order = new CustomerOrder();
        order.setFulfillment("DELIVERY");
        order.setStatus(OrderStatus.PLACED);

        OrderItem i1 = new OrderItem();
        i1.setOrder(order);
        i1.setProduct(p1);
        i1.setQuantity(2);
        i1.setUnitPrice(p1.getPrice());
        order.getItems().add(i1);

        OrderItem i2 = new OrderItem();
        i2.setOrder(order);
        i2.setProduct(p2);
        i2.setQuantity(1);
        i2.setUnitPrice(p2.getPrice());
        order.getItems().add(i2);

        BigDecimal subtotal = i1.getUnitPrice().multiply(BigDecimal.valueOf(i1.getQuantity()))
                .add(i2.getUnitPrice().multiply(BigDecimal.valueOf(i2.getQuantity())));
        // 64 * 2 + 249 * 1 = 128 + 249 = 377
        assertEquals(new BigDecimal("377.00"), subtotal);

        // Subtotal >= 300 -> Delivery fee = 0
        BigDecimal deliveryFee = subtotal.compareTo(new BigDecimal("300.00")) >= 0 ? BigDecimal.ZERO : new BigDecimal("40.00");
        assertEquals(BigDecimal.ZERO, deliveryFee);

        order.setSubtotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setTotal(subtotal.add(deliveryFee));
        assertEquals(new BigDecimal("377.00"), order.getTotal());
    }

    @Test
    void testReturnExchangeModel() {
        CustomerOrder order = new CustomerOrder();
        order.setId(101L);
        order.setStatus(OrderStatus.DELIVERED);

        ReturnExchangeRequest ret = new ReturnExchangeRequest();
        ret.setId(1L);
        ret.setOrder(order);
        ret.setType(ReturnExchangeType.RETURN);
        ret.setStatus(ReturnExchangeStatus.PENDING);
        ret.setReason("Damaged packaging");
        ret.setQuantity(1);
        ret.setRefundAmount(new BigDecimal("64.00"));

        assertEquals(ReturnExchangeStatus.PENDING, ret.getStatus());
        assertEquals(ReturnExchangeType.RETURN, ret.getType());
        assertEquals(101L, ret.getOrder().getId());
        assertEquals("Damaged packaging", ret.getReason());
    }
}
