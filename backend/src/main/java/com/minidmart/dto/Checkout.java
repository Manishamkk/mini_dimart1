package com.minidmart.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

/**
 * DTO representing a checkout request.
 */
public record Checkout(
		@NotEmpty List<@Valid Line> items,
		@NotBlank String fulfillment,
		String address,
		String phone,
		String notes,
		String scheduledAt
) {
}
