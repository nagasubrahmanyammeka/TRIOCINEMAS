package com.klu.theaterservice.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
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
        request.setRequestURI("/api/theaters/1");
    }

    @Test
    @DisplayName("handleTheaterNotFound: Maps TheaterNotFoundException to 404 NOT_FOUND")
    void handleTheaterNotFound() {
        TheaterNotFoundException ex = new TheaterNotFoundException("Theater 1 not found");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleTheaterNotFound(ex, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals(404, response.getBody().getStatus());
        assertEquals("Theater 1 not found", response.getBody().getMessage());
        assertEquals("/api/theaters/1", response.getBody().getPath());
    }

    @Test
    @DisplayName("handleShowNotFound: Maps ShowNotFoundException to 404 NOT_FOUND")
    void handleShowNotFound() {
        ShowNotFoundException ex = new ShowNotFoundException("Show 100 not found");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleShowNotFound(ex, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals(404, response.getBody().getStatus());
        assertEquals("Show 100 not found", response.getBody().getMessage());
    }

    @Test
    @DisplayName("handleInsufficientSeats: Maps InsufficientSeatsException to 400 BAD_REQUEST")
    void handleInsufficientSeats() {
        InsufficientSeatsException ex = new InsufficientSeatsException("Not enough seats");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleInsufficientSeats(ex, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().getStatus());
        assertEquals("Not enough seats", response.getBody().getMessage());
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
    @DisplayName("handleValidation: Maps MethodArgumentNotValidException to 400 BAD_REQUEST")
    void handleValidation() {
        org.springframework.validation.BeanPropertyBindingResult bindingResult =
                new org.springframework.validation.BeanPropertyBindingResult(new Object(), "showRequest");
        bindingResult.addError(new FieldError("showRequest", "ticketPrice", "Price is required"));
        MethodArgumentNotValidException ex = new MethodArgumentNotValidException(null, bindingResult);

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleValidation(ex, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().getStatus());
        assertTrue(response.getBody().getMessage().contains("Price is required"));
    }

    @Test
    @DisplayName("handleGeneral: Maps general Exception to 500 INTERNAL_SERVER_ERROR")
    void handleGeneral() {
        Exception ex = new RuntimeException("DB offline");

        ResponseEntity<ErrorResponse> response = exceptionHandler.handleGeneral(ex, request);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals(500, response.getBody().getStatus());
        assertEquals("DB offline", response.getBody().getMessage());
    }
}
