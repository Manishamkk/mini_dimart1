package com.minidmart.dto;

import com.minidmart.model.Role;
import java.time.LocalDateTime;

public record ProfileDto(
		Long id,
		String name,
		String email,
		String phone,
		String address,
		Role role,
		LocalDateTime createdAt
) {
}
