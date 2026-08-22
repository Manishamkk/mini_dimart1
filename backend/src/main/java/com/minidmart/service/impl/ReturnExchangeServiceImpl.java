package com.minidmart.service.impl;

import com.minidmart.dto.ReturnRequestDto;
import com.minidmart.dto.ReturnStatusUpdateDto;
import com.minidmart.model.*;
import com.minidmart.repo.OrderRepository;
import com.minidmart.repo.ProductRepository;
import com.minidmart.repo.ReturnExchangeRepository;
import com.minidmart.repo.UserRepository;
import com.minidmart.service.AuditLogService;
import com.minidmart.service.ReturnExchangeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReturnExchangeServiceImpl implements ReturnExchangeService {

    private final ReturnExchangeRepository returnExchangeRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public ReturnExchangeRequest requestReturnExchange(ReturnRequestDto dto, Authentication authentication) {
        CustomerOrder order = orderRepository.findById(dto.orderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + dto.orderId()));

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!order.getCustomer().getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new AccessDeniedException("You can only request return/exchange for your own orders");
        }

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new IllegalArgumentException("Return or exchange is only available for DELIVERED orders (Current status: " + order.getStatus() + ")");
        }

        OrderItem targetItem = null;
        String productName = "Entire Order";
        BigDecimal refundAmount = BigDecimal.ZERO;

        if (dto.orderItemId() != null) {
            targetItem = order.getItems().stream()
                    .filter(i -> i.getId().equals(dto.orderItemId()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Item not found in order"));

            if (dto.quantity() > targetItem.getQuantity()) {
                throw new IllegalArgumentException("Requested quantity (" + dto.quantity() + ") exceeds purchased quantity (" + targetItem.getQuantity() + ")");
            }

            productName = targetItem.getProduct().getName();
            if (dto.type() == ReturnExchangeType.RETURN) {
                refundAmount = targetItem.getUnitPrice().multiply(BigDecimal.valueOf(dto.quantity()));
            }
        } else {
            if (dto.type() == ReturnExchangeType.RETURN) {
                refundAmount = order.getTotal();
            }
        }

        ReturnExchangeRequest req = new ReturnExchangeRequest();
        req.setOrder(order);
        req.setUser(user);
        req.setOrderItem(targetItem);
        req.setProductName(productName);
        req.setType(dto.type());
        req.setStatus(ReturnExchangeStatus.PENDING);
        req.setReason(dto.reason().trim());
        req.setExchangeDetails(dto.exchangeDetails() != null ? dto.exchangeDetails().trim() : null);
        req.setQuantity(dto.quantity());
        req.setRefundAmount(refundAmount);

        req = returnExchangeRepository.save(req);

        auditLogService.log(
                "RETURN_EXCHANGE_REQUESTED",
                "ReturnExchangeRequest",
                req.getId().toString(),
                user.getEmail(),
                "Customer requested " + dto.type() + " for Order #" + order.getId() + " (" + productName + "). Reason: " + dto.reason()
        );

        return req;
    }

    @Override
    public List<ReturnExchangeRequest> getMyRequests(Authentication authentication) {
        return returnExchangeRepository.findByUserEmailOrderByCreatedAtDesc(authentication.getName());
    }

    @Override
    public List<ReturnExchangeRequest> getAllRequests() {
        return returnExchangeRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    @Transactional
    public ReturnExchangeRequest updateRequestStatus(Long id, ReturnStatusUpdateDto dto, Authentication authentication) {
        ReturnExchangeRequest req = returnExchangeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Return/Exchange request not found with id: " + id));

        req.setStatus(dto.status());
        if (dto.staffNotes() != null) {
            req.setStaffNotes(dto.staffNotes().trim());
        }
        if (dto.refundAmount() != null) {
            req.setRefundAmount(dto.refundAmount());
        }
        req.setProcessedBy(authentication.getName());

        // Inventory handling if restock requested or completed
        boolean shouldRestock = Boolean.TRUE.equals(dto.restock()) || dto.status() == ReturnExchangeStatus.COMPLETED;
        if (shouldRestock && !req.isRestocked() && req.getOrderItem() != null && req.getOrderItem().getProduct() != null) {
            Product product = req.getOrderItem().getProduct();
            product.setStock(product.getStock() + req.getQuantity());
            productRepository.save(product);
            req.setRestocked(true);
            auditLogService.log(
                    "INVENTORY_RESTOCKED_FROM_RETURN",
                    "Product",
                    product.getId().toString(),
                    authentication.getName(),
                    "Restocked " + req.getQuantity() + " unit(s) of " + product.getName() + " from " + req.getType() + " request #" + req.getId()
            );
        }

        req = returnExchangeRepository.save(req);

        auditLogService.log(
                "RETURN_EXCHANGE_STATUS_UPDATED",
                "ReturnExchangeRequest",
                req.getId().toString(),
                authentication.getName(),
                "Return request #" + req.getId() + " updated to " + dto.status() + " by staff " + authentication.getName()
        );

        return req;
    }
}
