package com.minidmart.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.*;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import java.util.*;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

	@Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
	private String allowedOrigins;

	@Bean
	BCryptPasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	SecurityFilterChain chain(HttpSecurity http, JwtFilter filter) throws Exception {
		return http.csrf(c -> c.disable())
				.cors(c -> c.configurationSource(r -> {
					var x = new CorsConfiguration();
					List<String> origins = Arrays.stream(allowedOrigins.split(","))
							.map(String::trim)
							.filter(s -> !s.isEmpty())
							.toList();
					x.setAllowedOrigins(origins.isEmpty() ? List.of("http://localhost:5173") : origins);
					x.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
					x.setAllowedHeaders(List.of("*"));
					x.setAllowCredentials(true);
					return x;
				}))
				.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(a -> a
						.requestMatchers("/api/auth/login", "/api/auth/register").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/products", "/api/products/categories", "/api/products/{id:[0-9]+}").permitAll()
						.requestMatchers("/api/admin/**").hasRole("ADMIN")
						.requestMatchers("/api/staff/**").hasAnyRole("STAFF", "ADMIN")
						.anyRequest().authenticated()
				)
				.addFilterBefore(filter, UsernamePasswordAuthenticationFilter.class)
				.build();
	}
}