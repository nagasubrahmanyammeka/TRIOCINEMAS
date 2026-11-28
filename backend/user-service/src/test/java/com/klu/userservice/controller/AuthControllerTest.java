package com.klu.userservice.controller;

import com.klu.userservice.dto.LoginRequest;
import com.klu.userservice.dto.LoginResponse;
import com.klu.userservice.dto.RegisterRequest;
import com.klu.userservice.dto.UserResponse;
import com.klu.userservice.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserService userService;

    @Mock
    private Authentication authentication;

    @InjectMocks
    private AuthController authController;

    private LoginRequest loginRequest;
    private LoginResponse loginResponse;
    private RegisterRequest registerRequest;
    private UserResponse userResponse;

    @BeforeEach
    void setUp() {
        loginRequest = new LoginRequest();
        loginRequest.setEmail("test@example.com");
        loginRequest.setPassword("secret123");

        loginResponse = new LoginResponse("mock-jwt-token", 1L, "Test User", "test@example.com", "ROLE_USER");
        registerRequest = new RegisterRequest("Test User", "test@example.com", "secret123", "9876543210");
        userResponse = new UserResponse(1L, "Test User", "test@example.com", "ROLE_USER", "9876543210", null, true, LocalDateTime.now());
    }

    @Test
    @DisplayName("login: Returns 200 OK and login response on valid credentials")
    void login_Success() {
        when(userService.login(loginRequest)).thenReturn(loginResponse);

        ResponseEntity<LoginResponse> response = authController.login(loginRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("mock-jwt-token", response.getBody().getToken());
        assertEquals(1L, response.getBody().getId());
        assertEquals("ROLE_USER", response.getBody().getRole());
        verify(userService, times(1)).login(loginRequest);
    }

    @Test
    @DisplayName("register: Returns 201 CREATED and login response on registration")
    void register_Success() {
        when(userService.registerAndAuthenticate(registerRequest)).thenReturn(loginResponse);

        ResponseEntity<LoginResponse> response = authController.register(registerRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals("mock-jwt-token", response.getBody().getToken());
        verify(userService, times(1)).registerAndAuthenticate(registerRequest);
    }

    @Test
    @DisplayName("getCurrentUser: Returns 200 OK and user details")
    void getCurrentUser_Success() {
        when(authentication.getName()).thenReturn("test@example.com");
        when(userService.getUserByEmail("test@example.com")).thenReturn(userResponse);

        ResponseEntity<UserResponse> response = authController.getCurrentUser(authentication);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Test User", response.getBody().getName());
        verify(userService, times(1)).getUserByEmail("test@example.com");
    }

    @Test
    @DisplayName("logout: Returns 200 OK with success message")
    void logout_Success() {
        ResponseEntity<Map<String, String>> response = authController.logout();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Logged out successfully", response.getBody().get("message"));
    }
}
