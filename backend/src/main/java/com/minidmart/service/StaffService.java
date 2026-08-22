package com.minidmart.service;

import com.minidmart.dto.OrderStatusUpdateDto;
import com.minidmart.dto.ReturnStatusUpdateDto;
import com.minidmart.model.CustomerOrder;
import com.minidmart.model.OrderStatus;
import com.minidmart.model.ReturnExchangeRequest;
import com.minidmart.model.ReturnExchangeStatus;
import org.springframework.security.core.Authentication;
import java.util.List;
import java.util.Map;

public interface StaffService {
    Map<String, Object> getSummary();
    List<CustomerOrder> getAllOrders(String fulfillment, OrderStatus status);
    CustomerOrder updateOrderStatus(Long id, OrderStatusUpdateDto dto, Authentication authentication);
    List<ReturnExchangeRequest> getReturnRequests(ReturnExchangeStatus status);
    ReturnExchangeRequest updateReturnRequest(Long id, ReturnStatusUpdateDto dto, Authentication authentication);
}
