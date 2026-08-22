package com.minidmart.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * DTO representing a single line item within a checkout.
 */
public record Line(@NotNull Long productId, @Min(1) int quantity) {
}
