package com.minidmart.controller;

import com.minidmart.dto.OrderStatusUpdateDto;
import com.minidmart.dto.ReturnStatusUpdateDto;
import com.minidmart.model.CustomerOrder;
import com.minidmart.model.OrderStatus;
import com.minidmart.model.ReturnExchangeRequest;
import com.minidmart.model.ReturnExchangeStatus;
import com.minidmart.service.StaffService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class StaffController {
	
	private final StaffService staffService;

	public StaffController(StaffService staffService) {
		this.staffService = staffService;
	}

	@GetMapping("/summary")
	public Map<String, Object> summary() {
		return staffService.getSummary();
	}

	@GetMapping("/orders")
	public List<CustomerOrder> orders(
			@RequestParam(required = false) String fulfillment,
			@RequestParam(required = false) OrderStatus status) {
		return staffService.getAllOrders(fulfillment, status);
	}

	@PatchMapping("/orders/{id}/status")
	public CustomerOrder updateOrderStatus(
			@PathVariable Long id,
			@Valid @RequestBody OrderStatusUpdateDto dto,
			Authentication authentication) {
		return staffService.updateOrderStatus(id, dto, authentication);
	}

	@GetMapping("/returns")
	public List<ReturnExchangeRequest> returns(
			@RequestParam(required = false) ReturnExchangeStatus status) {
		return staffService.getReturnRequests(status);
	}

	@PatchMapping("/returns/{id}/status")
	public ReturnExchangeRequest updateReturnStatus(
			@PathVariable Long id,
			@Valid @RequestBody ReturnStatusUpdateDto dto,
			Authentication authentication) {
		return staffService.updateReturnRequest(id, dto, authentication);
	}
}