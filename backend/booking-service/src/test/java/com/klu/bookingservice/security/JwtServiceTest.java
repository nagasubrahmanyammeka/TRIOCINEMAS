package com.klu.bookingservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    private final String secret =
            "moviebookingjwtsecretkeyformicroservicesapplication2026klu";

    private SecretKey secretKey;

    @BeforeEach
    void setUp() {

        jwtService = new JwtService(secret);

        secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8));
    }

    private String generateToken() {

        return Jwts.builder()
                .subject("user@gmail.com")
                .claim("role", "USER")
                .claim("id", 10L)
                .issuedAt(new Date())
                .expiration(Date.from(
                        Instant.now().plusSeconds(3600)))
                .signWith(secretKey)
                .compact();
    }

    @Test
    void testValidateAndExtractClaims() {

        String token = generateToken();

        Claims claims =
                jwtService.validateAndExtractClaims(token);

        assertNotNull(claims);

        assertEquals(
                "user@gmail.com",
                claims.getSubject());
    }

    @Test
    void testExtractEmail() {

        String token = generateToken();

        String email = jwtService.extractEmail(token);

        assertEquals("user@gmail.com", email);
    }

    @Test
    void testExtractRole() {

        String token = generateToken();

        String role = jwtService.extractRole(token);

        assertEquals("USER", role);
    }

    @Test
    void testExtractUserId() {

        String token = generateToken();

        Long userId = jwtService.extractUserId(token);

        assertEquals(10L, userId);
    }

    @Test
    void testIsTokenExpiredFalse() {

        String token = generateToken();

        Claims claims =
                jwtService.validateAndExtractClaims(token);

        assertFalse(jwtService.isTokenExpired(claims));
    }

    @Test
    void testIsTokenExpiredTrue() {

        Claims claims = Jwts.claims()
                .expiration(Date.from(
                        Instant.now().minusSeconds(3600)))
                .build();

        assertTrue(jwtService.isTokenExpired(claims));
    }

    @Test
    void testInvalidToken() {

        assertThrows(
                Exception.class,
                () -> jwtService.validateAndExtractClaims(
                        "invalid-token")
        );
    }
}