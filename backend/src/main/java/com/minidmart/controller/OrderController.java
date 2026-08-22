package com.minidmart.controller;

import com.minidmart.dto.Checkout;
import com.minidmart.model.CustomerOrder;
import com.minidmart.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
	
	private final OrderService orderService;

	public OrderController(OrderService orderService) {
		this.orderService = orderService;
	}

	@GetMapping("/my")
	public List<CustomerOrder> mine(Authentication a) {
		return orderService.listMyOrders(a);
	}

	@GetMapping("/{id}")
	public CustomerOrder one(@PathVariable Long id, Authentication a) {
		return orderService.getOrderById(id, a);
	}

	@PostMapping
	public CustomerOrder checkout(@Valid @RequestBody Checkout c, Authentication a) {
		return orderService.checkout(c, a);
	}

	@PatchMapping("/{id}/cancel")
	public CustomerOrder cancel(@PathVariable Long id, Authentication a) {
		return orderService.cancelOrder(id, a);
	}
}