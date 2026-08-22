package com.minidmart.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.minidmart.dto.Checkout;
import com.minidmart.dto.Line;
import com.minidmart.model.CustomerOrder;
import com.minidmart.model.OrderItem;
import com.minidmart.model.OrderStatus;
import com.minidmart.model.Product;
import com.minidmart.model.User;
import com.minidmart.repo.OrderRepository;
import com.minidmart.repo.ProductRepository;
import com.minidmart.repo.UserRepository;
import com.minidmart.service.AuditLogService;
import com.minidmart.service.OrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final AuditLogService auditLogService;

    @Override
    public List<CustomerOrder> listMyOrders(Authentication authentication) {
        return orderRepository.findByCustomerEmailOrderByCreatedAtDesc(authentication.getName());
    }

    @Override
    public CustomerOrder getOrderById(Long id, Authentication authentication) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));

        boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_STAFF") || a.getAuthority().equals("ROLE_ADMIN"));

        if (!isStaffOrAdmin && !order.getCustomer().getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new AccessDeniedException("You do not have permission to view this order");
        }
        return order;
    }

    @Override
    @Transactional
    public CustomerOrder checkout(Checkout checkout, Authentication authentication) {
        User customer = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Customer account not found"));

        if (checkout.items() == null || checkout.items().isEmpty()) {
            throw new IllegalArgumentException("Basket cannot be empty");
        }

        String fulfillment = checkout.fulfillment() != null ? checkout.fulfillment().toUpperCase().trim() : "DELIVERY";
        if (!fulfillment.equals("DELIVERY") && !fulfillment.equals("PICKUP")) {
            fulfillment = "DELIVERY";
        }

        String address = checkout.address();
        if ("DELIVERY".equals(fulfillment)) {
            if (address == null || address.isBlank()) {
                address = customer.getAddress();
            }
            if (address == null || address.isBlank()) {
                throw new IllegalArgumentException("Delivery address is required for home delivery");
            }
        } else {
            address = "Store Pickup (Mini D-Mart Central Counter)";
        }

        String phone = checkout.phone();
        if (phone == null || phone.isBlank()) {
            phone = customer.getPhone();
        }

        CustomerOrder order = new CustomerOrder();
        order.setCustomer(customer);
        order.setFulfillment(fulfillment);
        order.setAddress(address);
        order.setPhone(phone);
        order.setNotes(checkout.notes());

        if (checkout.scheduledAt() != null && !checkout.scheduledAt().isBlank()) {
            try {
                order.setScheduledAt(LocalDateTime.parse(checkout.scheduledAt()));
            } catch (Exception e) {
                try {
                    order.setScheduledAt(LocalDateTime.parse(checkout.scheduledAt(), DateTimeFormatter.ISO_DATE_TIME));
                } catch (Exception ex) {
                    order.setScheduledAt(LocalDateTime.now().plusDays(1));
                }
            }
        } else if ("PICKUP".equals(fulfillment)) {
            order.setScheduledAt(LocalDateTime.now().plusHours(3));
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        for (Line line : checkout.items()) {
            Product product = productRepository.findById(line.productId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + line.productId()));
            
            if (!product.isActive()) {
                throw new IllegalArgumentException("Product " + product.getName() + " is currently unavailable");
            }

            if (product.getStock() < line.quantity()) {
                throw new IllegalArgumentException("Insufficient stock for " + product.getName() + " (available: " + product.getStock() + ")");
            }

            product.setStock(product.getStock() - line.quantity());
            productRepository.save(product);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(line.quantity());
            item.setUnitPrice(product.getPrice());
            order.getItems().add(item);

            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(line.quantity())));
        }

        BigDecimal deliveryFee = BigDecimal.ZERO;
        if ("DELIVERY".equals(fulfillment)) {
            // Free delivery on orders >= 300, else 40
            if (subtotal.compareTo(new BigDecimal("300")) < 0) {
                deliveryFee = new BigDecimal("40.00");
            }
        }

        BigDecimal discount = BigDecimal.ZERO;
        BigDecimal total = subtotal.add(deliveryFee).subtract(discount);

        order.setSubtotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setDiscount(discount);
        order.setTotal(total);
        order.setStatus(OrderStatus.PLACED);

        order = orderRepository.save(order);

        auditLogService.log(
                "ORDER_CREATED",
                "CustomerOrder",
                order.getId().toString(),
                customer.getEmail(),
                "Order #" + order.getId() + " placed. Fulfillment: " + fulfillment + ", Total: " + total
        );

        return order;
    }

    @Override
    @Transactional
    public CustomerOrder cancelOrder(Long id, Authentication authentication) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));

        boolean isStaffOrAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_STAFF") || a.getAuthority().equals("ROLE_ADMIN"));

        if (!isStaffOrAdmin && !order.getCustomer().getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new AccessDeniedException("Not your order");
        }

        if (order.getStatus() != OrderStatus.PLACED && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new IllegalArgumentException("Order cannot be cancelled in status: " + order.getStatus());
        }

        // Restore stock
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            if (product != null) {
                product.setStock(product.getStock() + item.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        order = orderRepository.save(order);

        auditLogService.log(
                "ORDER_CANCELLED",
                "CustomerOrder",
                order.getId().toString(),
                authentication.getName(),
                "Order #" + order.getId() + " was cancelled. Stock restored."
        );

        return order;
    }
}
