package com.klu.userservice.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler exceptionHandler;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {
        exceptionHandler = new GlobalExceptionHandler();
        request = new MockHttpServletRequest();
        request.setRequestURI("/api/users/test");
    }

    @Test
    @DisplayName("handleNotFound: Maps ResourceNotFoundException to 404 NOT_FOUND")
    void handleNotFound() {
        ResourceNotFoundException ex = new ResourceNotFoundException("User not found");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleNotFound(ex, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals(404, response.getBody().getStatus());
        assertEquals("User not found", response.getBody().getMessage());
        assertEquals("/api/users/test", response.getBody().getPath());
    }

    @Test
    @DisplayName("handleInvalidCredentials: Maps InvalidCredentialsException to 401 UNAUTHORIZED")
    void handleInvalidCredentials() {
        InvalidCredentialsException ex = new InvalidCredentialsException("Invalid password");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleInvalidCredentials(ex, request);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(401, response.getBody().getStatus());
        assertEquals("Invalid password", response.getBody().getMessage());
    }

    @Test
    @DisplayName("handleUserAlreadyExists: Maps UserAlreadyExistsException to 400 BAD_REQUEST")
    void handleUserAlreadyExists() {
        UserAlreadyExistsException ex = new UserAlreadyExistsException("Email exists");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleUserAlreadyExists(ex, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().getStatus());
        assertEquals("Email exists", response.getBody().getMessage());
    }

    @Test
    @DisplayName("handleAccessDenied: Maps AccessDeniedException to 403 FORBIDDEN")
    void handleAccessDenied() {
        AccessDeniedException ex = new AccessDeniedException("Access denied");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleAccessDenied(ex, request);

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertEquals(403, response.getBody().getStatus());
        assertTrue(response.getBody().getMessage().contains("Access denied"));
    }

    @Test
    @DisplayName("handleAuthentication: Maps AuthenticationException to 401 UNAUTHORIZED")
    void handleAuthentication() {
        BadCredentialsException ex = new BadCredentialsException("Bad auth");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleAuthentication(ex, request);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(401, response.getBody().getStatus());
        assertEquals("Bad auth", response.getBody().getMessage());
    }

    @Test
    @DisplayName("handleValidation: Maps MethodArgumentNotValidException to 400 BAD_REQUEST with field error details")
    void handleValidation() {
        org.springframework.validation.BeanPropertyBindingResult bindingResult =
                new org.springframework.validation.BeanPropertyBindingResult(new Object(), "user");
        bindingResult.addError(new FieldError("user", "email", "Email must be valid"));
        MethodArgumentNotValidException ex = new MethodArgumentNotValidException(null, bindingResult);

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleValidation(ex, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().getStatus());
        assertTrue(response.getBody().getMessage().contains("Email must be valid"));
    }

    @Test
    @DisplayName("handleGeneral: Maps general Exception to 500 INTERNAL_SERVER_ERROR")
    void handleGeneral() {
        Exception ex = new RuntimeException("Unexpected db crash");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleGeneral(ex, request);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals(500, response.getBody().getStatus());
        assertEquals("Unexpected db crash", response.getBody().getMessage());
    }
}
