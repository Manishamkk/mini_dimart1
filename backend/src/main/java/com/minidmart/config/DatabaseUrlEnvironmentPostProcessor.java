package com.minidmart.config;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {
	@Override
	public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
		String databaseUrl = environment.getProperty("DATABASE_URL");
		if (databaseUrl == null || databaseUrl.isBlank()) {
			return;
		}

		if (!databaseUrl.startsWith("postgres://") && !databaseUrl.startsWith("postgresql://")) {
			return;
		}

		URI uri = URI.create(databaseUrl);
		String userInfo = uri.getUserInfo();
		String username = "";
		String password = "";
		if (userInfo != null) {
			String[] parts = userInfo.split(":", 2);
			username = decode(parts[0]);
			if (parts.length > 1) {
				password = decode(parts[1]);
			}
		}

		String query = uri.getRawQuery();
		String jdbcUrl = "jdbc:postgresql://" + uri.getHost()
				+ (uri.getPort() > 0 ? ":" + uri.getPort() : "")
				+ uri.getPath()
				+ (query != null && !query.isBlank() ? "?" + query : "");

		Map<String, Object> properties = new HashMap<>();
		properties.put("spring.datasource.url", jdbcUrl);
		properties.put("spring.datasource.username", username);
		properties.put("spring.datasource.password", password);
		properties.put("spring.datasource.driver-class-name", "org.postgresql.Driver");
		environment.getPropertySources().addFirst(new MapPropertySource("renderDatabaseUrl", properties));
	}

	private String decode(String value) {
		return URLDecoder.decode(value, StandardCharsets.UTF_8);
	}
}
