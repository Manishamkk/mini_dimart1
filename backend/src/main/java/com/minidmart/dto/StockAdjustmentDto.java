package com.minidmart.dto;

import jakarta.validation.constraints.NotNull;

public record StockAdjustmentDto(
		@NotNull(message = "Delta amount is required") Integer delta,
		Integer setStockTo
) {
}
