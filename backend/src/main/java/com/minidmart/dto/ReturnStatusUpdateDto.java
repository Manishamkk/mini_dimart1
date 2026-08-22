package com.minidmart.dto;

import com.minidmart.model.ReturnExchangeStatus;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ReturnStatusUpdateDto(
		@NotNull(message = "Status is required") ReturnExchangeStatus status,
		String staffNotes,
		BigDecimal refundAmount,
		Boolean restock
) {
}
