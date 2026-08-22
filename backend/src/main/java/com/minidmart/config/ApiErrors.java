package com.minidmart.config;

import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestControllerAdvice
public class ApiErrors {

	@ExceptionHandler(IllegalArgumentException.class)
	ResponseEntity<?> handleIllegalArgument(IllegalArgumentException e) {
		return ResponseEntity.badRequest().body(Map.of(
				"status", 400,
				"error", "Bad Request",
				"message", e.getMessage() != null ? e.getMessage() : "Invalid input data"
		));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	ResponseEntity<?> handleValidationExceptions(MethodArgumentNotValidException ex) {
		Map<String, String> fieldErrors = new LinkedHashMap<>();
		for (FieldError error : ex.getBindingResult().getFieldErrors()) {
			fieldErrors.put(error.getField(), error.getDefaultMessage());
		}
		String firstErrorMessage = ex.getBindingResult().getFieldErrors().stream()
				.map(FieldError::getDefaultMessage)
				.findFirst()
				.orElse("Validation failed");

		return ResponseEntity.badRequest().body(Map.of(
				"status", 400,
				"error", "Validation Error",
				"message", firstErrorMessage,
				"fieldErrors", fieldErrors
		));
	}

	@ExceptionHandler(AccessDeniedException.class)
	ResponseEntity<?> handleAccessDenied(AccessDeniedException e) {
		return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
				"status", 403,
				"error", "Forbidden",
				"message", e.getMessage() != null ? e.getMessage() : "Access denied"
		));
	}

	@ExceptionHandler(BadCredentialsException.class)
	ResponseEntity<?> handleBadCredentials(BadCredentialsException e) {
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
				"status", 401,
				"error", "Unauthorized",
				"message", "Invalid credentials"
		));
	}

	@ExceptionHandler(Exception.class)
	ResponseEntity<?> handleGeneralException(Exception e) {
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
				"status", 500,
				"error", "Internal Server Error",
				"message", "An unexpected error occurred",
				"detail", e.getMessage() != null ? e.getMessage() : ""
		));
	}
}