package com.klu.bookingservice.exception;

import jakarta.servlet.http.HttpServletRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;
    private HttpServletRequest request;

    @BeforeEach
    void setUp() {

        handler = new GlobalExceptionHandler();

        MockHttpServletRequest mockRequest =
                new MockHttpServletRequest();

        mockRequest.setRequestURI("/api/bookings/1");

        request = mockRequest;
    }

    @Test
    void testBookingNotFound() {

        BookingNotFoundException exception =
                new BookingNotFoundException("Booking not found");

        ResponseEntity<ErrorResponse> response =
                handler.handleBookingNotFound(exception, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());

        assertEquals(404, response.getBody().getStatus());

        assertEquals(
                "Booking not found",
                response.getBody().getMessage());

        assertEquals(
                "/api/bookings/1",
                response.getBody().getPath());
    }

    @Test
    void testInsufficientSeats() {

        InsufficientSeatsException exception =
                new InsufficientSeatsException("Not enough seats");

        ResponseEntity<ErrorResponse> response =
                handler.handleInsufficientSeats(exception, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());

        assertEquals(400, response.getBody().getStatus());

        assertEquals(
                "Not enough seats",
                response.getBody().getMessage());
    }

    @Test
    void testBookingException() {

        BookingException exception =
                new BookingException("Booking already cancelled");

        ResponseEntity<ErrorResponse> response =
                handler.handleBookingException(exception, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());

        assertEquals(
                "Booking already cancelled",
                response.getBody().getMessage());
    }

    @Test
    void testAccessDenied() {

        AccessDeniedException exception =
                new AccessDeniedException("Unauthorized");

        ResponseEntity<ErrorResponse> response =
                handler.handleAccessDenied(exception, request);

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());

        assertEquals(403, response.getBody().getStatus());

        assertEquals(
                "Access denied: insufficient permissions",
                response.getBody().getMessage());
    }

    @Test
    void testGeneralException() {

        Exception exception =
                new Exception("Something went wrong");

        ResponseEntity<ErrorResponse> response =
                handler.handleGeneral(exception, request);

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                response.getStatusCode());

        assertEquals(500, response.getBody().getStatus());

        assertEquals(
                "Something went wrong",
                response.getBody().getMessage());
    }

    @Test
    void testGeneralExceptionWithNullMessage() {

        Exception exception = new Exception((String) null);

        ResponseEntity<ErrorResponse> response =
                handler.handleGeneral(exception, request);

        assertEquals(500, response.getBody().getStatus());

        assertEquals(
                "Internal server error",
                response.getBody().getMessage());
    }
}