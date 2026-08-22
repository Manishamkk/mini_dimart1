package com.minidmart.service;

import java.util.List;
import org.springframework.security.core.Authentication;
import com.minidmart.model.CustomerOrder;
import com.minidmart.dto.Checkout;

public interface OrderService {
    List<CustomerOrder> listMyOrders(Authentication authentication);
    CustomerOrder getOrderById(Long id, Authentication authentication);
    CustomerOrder checkout(Checkout checkout, Authentication authentication);
    CustomerOrder cancelOrder(Long id, Authentication authentication);
}
