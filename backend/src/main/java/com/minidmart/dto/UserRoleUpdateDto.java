package com.minidmart.dto;

import com.minidmart.model.Role;
import jakarta.validation.constraints.NotNull;

public record UserRoleUpdateDto(
		@NotNull(message = "Role is required") Role role
) {
}
