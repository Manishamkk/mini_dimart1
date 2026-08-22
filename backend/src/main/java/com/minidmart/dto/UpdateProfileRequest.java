package com.minidmart.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateProfileRequest(
		@NotBlank(message = "Name cannot be blank") String name,
		String phone,
		String address
) {
}
