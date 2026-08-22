package com.minidmart.service.impl;

import com.minidmart.dto.OrderStatusUpdateDto;
import com.minidmart.dto.ReturnStatusUpdateDto;
import com.minidmart.model.*;
import com.minidmart.repo.OrderRepository;
import com.minidmart.repo.ProductRepository;
import com.minidmart.repo.ReturnExchangeRepository;
import com.minidmart.service.AuditLogService;
import com.minidmart.service.ReturnExchangeService;
import com.minidmart.service.StaffService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StaffServiceImpl implements StaffService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ReturnExchangeRepository returnExchangeRepository;
    private final ReturnExchangeService returnExchangeService;
    private final AuditLogService auditLogService;

    @Override
    public Map<String, Object> getSummary() {
        long totalOrders = orderRepository.count();
        long placed = orderRepository.countByStatus(OrderStatus.PLACED);
        long confirmed = orderRepository.countByStatus(OrderStatus.CONFIRMED);
        long preparing = orderRepository.countByStatus(OrderStatus.PREPARING);
        long ready = orderRepository.countByStatus(OrderStatus.READY);
        long outForDelivery = orderRepository.countByStatus(OrderStatus.OUT_FOR_DELIVERY);
        long delivered = orderRepository.countByStatus(OrderStatus.DELIVERED);
        long cancelled = orderRepository.countByStatus(OrderStatus.CANCELLED);

        long upcomingPickups = orderRepository.findAll().stream()
                .filter(o -> "PICKUP".equalsIgnoreCase(o.getFulfillment()) && o.getStatus() != OrderStatus.DELIVERED && o.getStatus() != OrderStatus.CANCELLED)
                .count();

        long pendingDeliveries = orderRepository.findAll().stream()
                .filter(o -> "DELIVERY".equalsIgnoreCase(o.getFulfillment()) && o.getStatus() != OrderStatus.DELIVERED && o.getStatus() != OrderStatus.CANCELLED)
                .count();

        long lowStockCount = productRepository.countByStockLessThanAndActiveTrue(10);
        long pendingReturns = returnExchangeRepository.countByStatus(ReturnExchangeStatus.PENDING);
        BigDecimal totalRevenue = orderRepository.calculateTotalRevenue();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalOrders", totalOrders);
        summary.put("placed", placed);
        summary.put("confirmed", confirmed);
        summary.put("preparing", preparing);
        summary.put("ready", ready);
        summary.put("outForDelivery", outForDelivery);
        summary.put("delivered", delivered);
        summary.put("cancelled", cancelled);
        summary.put("inProgress", placed + confirmed + preparing + ready + outForDelivery);
        summary.put("upcomingPickups", upcomingPickups);
        summary.put("pendingDeliveries", pendingDeliveries);
        summary.put("lowStockCount", lowStockCount);
        summary.put("pendingReturns", pendingReturns);
        summary.put("totalRevenue", totalRevenue != null ? totalRevenue : BigDecimal.ZERO);

        return summary;
    }

    @Override
    public List<CustomerOrder> getAllOrders(String fulfillment, OrderStatus status) {
        if (fulfillment != null && !fulfillment.isBlank() && status != null) {
            return orderRepository.findByFulfillmentAndStatusOrderByCreatedAtDesc(fulfillment.toUpperCase(), status);
        } else if (fulfillment != null && !fulfillment.isBlank()) {
            return orderRepository.findByFulfillmentOrderByCreatedAtDesc(fulfillment.toUpperCase());
        } else if (status != null) {
            return orderRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            return orderRepository.findAllByOrderByCreatedAtDesc();
        }
    }

    @Override
    @Transactional
    public CustomerOrder updateOrderStatus(Long id, OrderStatusUpdateDto dto, Authentication authentication) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));

        OrderStatus oldStatus = order.getStatus();
        OrderStatus newStatus = dto.status();

        // If cancelled by staff and wasn't cancelled before, restore stock
        if (newStatus == OrderStatus.CANCELLED && oldStatus != OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product p = item.getProduct();
                if (p != null) {
                    p.setStock(p.getStock() + item.getQuantity());
                    productRepository.save(p);
                }
            }
        }

        if (newStatus == OrderStatus.DELIVERED && order.getDeliveredAt() == null) {
            order.setDeliveredAt(LocalDateTime.now());
        }

        if (dto.notes() != null && !dto.notes().isBlank()) {
            order.setNotes(dto.notes().trim());
        }

        order.setStatus(newStatus);
        order = orderRepository.save(order);

        auditLogService.log(
                "ORDER_STATUS_UPDATE",
                "CustomerOrder",
                order.getId().toString(),
                authentication.getName(),
                "Order #" + order.getId() + " status transitioned: " + oldStatus + " -> " + newStatus + (dto.notes() != null ? " (Note: " + dto.notes() + ")" : "")
        );

        return order;
    }

    @Override
    public List<ReturnExchangeRequest> getReturnRequests(ReturnExchangeStatus status) {
        if (status != null) {
            return returnExchangeRepository.findByStatusOrderByCreatedAtDesc(status);
        }
        return returnExchangeRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public ReturnExchangeRequest updateReturnRequest(Long id, ReturnStatusUpdateDto dto, Authentication authentication) {
        return returnExchangeService.updateRequestStatus(id, dto, authentication);
    }
}
