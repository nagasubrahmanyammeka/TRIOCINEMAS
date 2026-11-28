package com.klu.bookingservice.security;

import io.jsonwebtoken.Claims;

import jakarta.servlet.FilterChain;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;

import org.springframework.mock.web.MockFilterChain;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtAuthenticationFilterTest {

    private JwtService jwtService;
    private JwtAuthenticationFilter filter;

    private MockHttpServletRequest request;
    private MockHttpServletResponse response;
    private MockFilterChain filterChain;

    @BeforeEach
    void setUp() {

        jwtService = mock(JwtService.class);

        filter = new JwtAuthenticationFilter(jwtService);

        request = new MockHttpServletRequest();

        response = new MockHttpServletResponse();

        filterChain = new MockFilterChain();

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void cleanUp() {

        SecurityContextHolder.clearContext();
    }

    @Test
    void testRequestWithoutAuthorizationHeader()
            throws Exception {

        filter.doFilter(request, response, filterChain);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication());

        assertNotNull(filterChain.getRequest());
    }

    @Test
    void testRequestWithInvalidAuthorizationHeader()
            throws Exception {

        request.addHeader("Authorization", "Basic invalid-token");

        filter.doFilter(request, response, filterChain);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication());

        verifyNoInteractions(jwtService);
    }

    @Test
    void testValidJwtToken() throws Exception {

        request.addHeader("Authorization", "Bearer valid-token");

        Claims claims = mock(Claims.class);

        when(jwtService.validateAndExtractClaims("valid-token"))
                .thenReturn(claims);

        when(jwtService.isTokenExpired(claims))
                .thenReturn(false);

        when(claims.getSubject())
                .thenReturn("user@gmail.com");

        when(claims.get("role"))
                .thenReturn("USER");

        when(jwtService.extractUserId("valid-token"))
                .thenReturn(10L);

        filter.doFilter(request, response, filterChain);

        assertEquals(
                10L,
                request.getAttribute("authenticatedUserId"));

        assertEquals(
                "user@gmail.com",
                request.getAttribute("authenticatedEmail"));

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);

        assertEquals("user@gmail.com", authentication.getPrincipal());

        assertTrue(
                authentication.getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ROLE_USER"))
        );
    }

    @Test
    void testExpiredJwtToken() throws Exception {

        request.addHeader("Authorization", "Bearer expired-token");

        Claims claims = mock(Claims.class);

        when(jwtService.validateAndExtractClaims("expired-token"))
                .thenReturn(claims);

        when(jwtService.isTokenExpired(claims))
                .thenReturn(true);

        filter.doFilter(request, response, filterChain);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication());
    }

    @Test
    void testInvalidJwtToken() throws Exception {

        request.addHeader("Authorization", "Bearer invalid-token");

        when(jwtService.validateAndExtractClaims("invalid-token"))
                .thenThrow(new RuntimeException("Invalid token"));

        filter.doFilter(request, response, filterChain);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication());

        assertNotNull(filterChain.getRequest());
    }
}