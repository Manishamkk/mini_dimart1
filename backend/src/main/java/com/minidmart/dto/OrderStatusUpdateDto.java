package com.minidmart.dto;

import com.minidmart.model.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusUpdateDto(
		@NotNull(message = "Order status is required") OrderStatus status,
		String notes
) {
}
