package com.klu.bookingservice.controller;

import com.klu.bookingservice.dto.RevenueResponse;
import com.klu.bookingservice.service.BookingService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ManagerRevenueControllerTest {

    private BookingService bookingService;

    private ManagerRevenueController controller;

    @BeforeEach
    void setUp() {

        bookingService = mock(BookingService.class);

        controller = new ManagerRevenueController(bookingService);
    }

    @Test
    void testGetRevenueSuccess() {

        RevenueResponse revenue =
                new RevenueResponse(10L, 25L, 6250.0);

        when(bookingService.getRevenueAnalytics())
                .thenReturn(revenue);

        ResponseEntity<RevenueResponse> response =
                controller.getRevenue();

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertNotNull(response.getBody());

        assertEquals(10L, response.getBody().getTotalBookings());

        assertEquals(25L, response.getBody().getTotalTickets());

        assertEquals(6250.0, response.getBody().getTotalFare());

        verify(bookingService, times(1))
                .getRevenueAnalytics();
    }

    @Test
    void testGetRevenueZeroValues() {

        RevenueResponse revenue =
                new RevenueResponse(0L, 0L, 0.0);

        when(bookingService.getRevenueAnalytics())
                .thenReturn(revenue);

        ResponseEntity<RevenueResponse> response =
                controller.getRevenue();

        assertEquals(0L, response.getBody().getTotalBookings());

        assertEquals(0L, response.getBody().getTotalTickets());

        assertEquals(0.0, response.getBody().getTotalFare());
    }

    @Test
    void testGetRevenueServiceCalledOnce() {

        when(bookingService.getRevenueAnalytics())
                .thenReturn(new RevenueResponse(5L, 10L, 2500.0));

        controller.getRevenue();

        verify(bookingService, times(1))
                .getRevenueAnalytics();
    }
}