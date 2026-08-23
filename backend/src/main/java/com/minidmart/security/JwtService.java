package com.minidmart.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class JwtService {
	private final SecretKey key;

	public JwtService(@Value("${JWT_SECRET:default-secret}") String secret) {
		key = Keys.hmacShaKeyFor(Arrays.copyOf(secret.getBytes(StandardCharsets.UTF_8), 32));
	}

	public String create(String email, String role) {
		return Jwts.builder().subject(email).claim("role", role).issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis() + 86400000)).signWith(key).compact();
	}

	public Claims claims(String token) {
		return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
	}

	public String email(String token) {
		return claims(token).getSubject();
	}

	public String role(String token) {
		return claims(token).get("role", String.class);
	}
}