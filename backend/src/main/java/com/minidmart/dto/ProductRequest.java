package com.minidmart.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProductRequest(
		@NotBlank(message = "Product name is required") String name,
		String description,
		@NotNull(message = "Price is required") @DecimalMin(value = "0.01", message = "Price must be positive") BigDecimal price,
		String imageUrl,
		@Min(value = 0, message = "Stock cannot be negative") int stock,
		String unit,
		Boolean active,
		@NotNull(message = "Category ID is required") Long categoryId
) {
}
