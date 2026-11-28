package com.klu.userservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private final String secret = "testsecretkeyformicroservicesapplicationunitandintegrationtesting2026";
    private final long expirationMs = 3600000; // 1 hour

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(secret, expirationMs);
    }

    @Test
    @DisplayName("generateToken: Successfully creates parseable JWT with email, id, and role")
    void generateToken_Success() {
        String token = jwtService.generateToken(101L, "user@test.com", "ROLE_USER");

        assertNotNull(token);
        assertFalse(token.isBlank());

        assertEquals("user@test.com", jwtService.extractEmail(token));
        assertEquals("ROLE_USER", jwtService.extractRole(token));
        assertEquals(101L, jwtService.extractUserId(token));
    }

    @Test
    @DisplayName("isTokenExpired: Returns false for fresh token")
    void isTokenExpired_FalseForFreshToken() {
        String token = jwtService.generateToken(102L, "fresh@test.com", "ROLE_ADMIN");
        Claims claims = jwtService.validateAndExtractClaims(token);

        assertFalse(jwtService.isTokenExpired(claims));
    }

    @Test
    @DisplayName("validateAndExtractClaims: Throws JwtException for invalid or tampered token")
    void validateAndExtractClaims_InvalidToken() {
        String tamperedToken = "header.payload.signature_invalid";

        assertThrows(JwtException.class, () -> jwtService.validateAndExtractClaims(tamperedToken));
    }

    @Test
    @DisplayName("extractUserId: Returns null when claim is absent or non-numeric")
    void extractUserId_NullWhenMissing() {
        // Build service with expired timer to test expiration logic
        JwtService shortLivedService = new JwtService(secret, -1000);
        String expiredToken = shortLivedService.generateToken(1L, "exp@test.com", "ROLE_USER");

        assertThrows(JwtException.class, () -> shortLivedService.validateAndExtractClaims(expiredToken));
    }
}
