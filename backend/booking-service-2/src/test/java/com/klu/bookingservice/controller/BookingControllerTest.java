package com.klu.bookingservice.controller;

import com.klu.bookingservice.dto.BookingRequest;
import com.klu.bookingservice.dto.BookingResponse;
import com.klu.bookingservice.service.BookingService;

import jakarta.servlet.http.HttpServletRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class BookingControllerTest {

    private BookingService bookingService;
    private BookingController bookingController;

    private BookingResponse bookingResponse;

    @BeforeEach
    void setUp() {

        bookingService = mock(BookingService.class);

        bookingController = new BookingController(bookingService);

        ReflectionTestUtils.setField(
                bookingController, "serverPort", "8004");

        ReflectionTestUtils.setField(
                bookingController, "serviceName", "BOOKING-SERVICE");

        bookingResponse = new BookingResponse(
                1L,
                10L,
                20L,
                30L,
                100L,
                2,
                250.0,
                500.0,
                LocalDateTime.now(),
                "CONFIRMED"
        );
    }

    @Test
    void testGetInstanceDetails() {

        ResponseEntity<Map<String, String>> response =
                bookingController.getInstanceDetails();

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertEquals(
                "BOOKING-SERVICE",
                response.getBody().get("service"));

        assertEquals(
                "8004",
                response.getBody().get("port"));
    }

    @Test
    void testBookTicketsSuccess() {

        BookingRequest request =
                new BookingRequest(10L, 20L, 30L, 100L, 2);

        MockHttpServletRequest httpRequest =
                new MockHttpServletRequest();

        httpRequest.setAttribute("authenticatedUserId", 10L);

        when(bookingService.createBooking(request, 10L))
                .thenReturn(bookingResponse);

        ResponseEntity<BookingResponse> response =
                bookingController.bookTickets(request, httpRequest);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());

        assertNotNull(response.getBody());

        assertEquals(1L, response.getBody().getId());

        verify(bookingService).createBooking(request, 10L);
    }

    @Test
    void testGetBookingById() {

        when(bookingService.getBookingById(1L))
                .thenReturn(bookingResponse);

        ResponseEntity<BookingResponse> response =
                bookingController.getBookingById(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertEquals(1L, response.getBody().getId());

        verify(bookingService).getBookingById(1L);
    }

    @Test
    void testGetBookingsByUserId() {

        when(bookingService.getBookingsByUserId(10L))
                .thenReturn(List.of(bookingResponse));

        ResponseEntity<List<BookingResponse>> response =
                bookingController.getBookingsByUserId(10L);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertEquals(1, response.getBody().size());

        verify(bookingService).getBookingsByUserId(10L);
    }

    @Test
    void testGetBookingHistory() {

        MockHttpServletRequest httpRequest =
                new MockHttpServletRequest();

        httpRequest.setAttribute("authenticatedUserId", 10L);

        when(bookingService.getBookingsByUserId(10L))
                .thenReturn(List.of(bookingResponse));

        ResponseEntity<List<BookingResponse>> response =
                bookingController.getBookingHistory(httpRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertEquals(1, response.getBody().size());

        verify(bookingService).getBookingsByUserId(10L);
    }

    @Test
    void testGetBookingHistoryDefaultUser() {

        MockHttpServletRequest httpRequest =
                new MockHttpServletRequest();

        when(bookingService.getBookingsByUserId(1L))
                .thenReturn(Collections.emptyList());

        ResponseEntity<List<BookingResponse>> response =
                bookingController.getBookingHistory(httpRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertTrue(response.getBody().isEmpty());

        verify(bookingService).getBookingsByUserId(1L);
    }

    @Test
    void testCancelBookingByUser() {

        MockHttpServletRequest httpRequest =
                new MockHttpServletRequest();

        httpRequest.setAttribute("authenticatedUserId", 10L);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        "user",
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                );

        when(bookingService.cancelBooking(1L, 10L, false))
                .thenReturn(bookingResponse);

        ResponseEntity<BookingResponse> response =
                bookingController.cancelBooking(
                        1L, authentication, httpRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        verify(bookingService).cancelBooking(1L, 10L, false);
    }

    @Test
    void testCancelBookingByAdmin() {

        MockHttpServletRequest httpRequest =
                new MockHttpServletRequest();

        httpRequest.setAttribute("authenticatedUserId", 99L);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        "admin",
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                );

        when(bookingService.cancelBooking(1L, 99L, true))
                .thenReturn(bookingResponse);

        ResponseEntity<BookingResponse> response =
                bookingController.cancelBooking(
                        1L, authentication, httpRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        verify(bookingService).cancelBooking(1L, 99L, true);
    }
}