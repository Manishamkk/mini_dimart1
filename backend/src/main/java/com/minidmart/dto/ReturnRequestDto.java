package com.minidmart.dto;

import com.minidmart.model.ReturnExchangeType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReturnRequestDto(
		@NotNull(message = "Order ID is required") Long orderId,
		Long orderItemId,
		@NotNull(message = "Request type is required") ReturnExchangeType type,
		@NotBlank(message = "Reason is required") String reason,
		String exchangeDetails,
		@Min(value = 1, message = "Quantity must be at least 1") int quantity
) {
}
