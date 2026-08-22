package com.minidmart.controller;

import com.minidmart.dto.ChangePasswordRequest;
import com.minidmart.dto.ProfileDto;
import com.minidmart.dto.UpdateProfileRequest;
import com.minidmart.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/register")
	public AuthResponse register(@Valid @RequestBody Register r) {
		return authService.register(r);
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody Credentials r) {
		return authService.login(r);
	}

	@GetMapping("/profile")
	public ProfileDto getProfile(Authentication authentication) {
		return authService.getProfile(authentication.getName());
	}

	@PutMapping("/profile")
	public ProfileDto updateProfile(@Valid @RequestBody UpdateProfileRequest request, Authentication authentication) {
		return authService.updateProfile(authentication.getName(), request);
	}

	@PutMapping("/password")
	public java.util.Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
		authService.changePassword(authentication.getName(), request);
		return java.util.Map.of("message", "Password updated successfully");
	}

	public static record Credentials(
			@Email(message = "Invalid email format") @NotBlank(message = "Email is required") String email,
			@NotBlank(message = "Password is required") String password) {
	}

	public static record Register(
			@NotBlank(message = "Name is required") String name,
			@Email(message = "Invalid email format") @NotBlank(message = "Email is required") String email,
			@NotBlank(message = "Password is required") @Size(min = 6, message = "Password must be at least 6 characters") String password) {
	}

	public static record AuthResponse(
			String token,
			String name,
			String email,
			String role,
			String phone,
			String address) {
		// Overloaded constructor supporting 4 parameters
		public AuthResponse(String token, String name, String email, String role) {
			this(token, name, email, role, null, null);
		}
	}
}