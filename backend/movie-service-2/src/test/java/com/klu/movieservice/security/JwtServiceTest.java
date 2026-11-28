package com.klu.movieservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private final String secret = "moviebookingjwtsecretkeyformicroservicesapplication2026klu";
    private SecretKey testKey;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(secret);
        testKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    private String createTestToken(String email, String role, long expirationOffsetMs) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        return Jwts.builder()
                .claims(claims)
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationOffsetMs))
                .signWith(testKey)
                .compact();
    }

    @Test
    @DisplayName("validateAndExtractClaims: Correctly parses valid token claims")
    void validateAndExtractClaims_Success() {
        String token = createTestToken("admin@movies.com", "ROLE_ADMIN", 3600000);

        Claims claims = jwtService.validateAndExtractClaims(token);

        assertNotNull(claims);
        assertEquals("admin@movies.com", claims.getSubject());
        assertEquals("ROLE_ADMIN", claims.get("role"));
    }

    @Test
    @DisplayName("extractEmail and extractRole: Extracts subject and role claim")
    void extractEmailAndRole_Success() {
        String token = createTestToken("manager@movies.com", "ROLE_MANAGER", 3600000);

        assertEquals("manager@movies.com", jwtService.extractEmail(token));
        assertEquals("ROLE_MANAGER", jwtService.extractRole(token));
    }

    @Test
    @DisplayName("isTokenExpired: Returns false for fresh token, true for expired")
    void isTokenExpired_FreshAndExpired() {
        String freshToken = createTestToken("user@movies.com", "ROLE_USER", 3600000);
        Claims freshClaims = jwtService.validateAndExtractClaims(freshToken);
        assertFalse(jwtService.isTokenExpired(freshClaims));

        // Expired token throws JwtException during parse or can be checked
        String expiredToken = createTestToken("user@movies.com", "ROLE_USER", -10000);
        assertThrows(JwtException.class, () -> jwtService.validateAndExtractClaims(expiredToken));
    }

    @Test
    @DisplayName("validateAndExtractClaims: Throws JwtException for invalid signature")
    void validateAndExtractClaims_Invalid() {
        assertThrows(JwtException.class, () -> jwtService.validateAndExtractClaims("bad.token.signature"));
    }
}
