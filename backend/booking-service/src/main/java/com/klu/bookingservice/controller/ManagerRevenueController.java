package com.klu.bookingservice.controller;

import com.klu.bookingservice.dto.RevenueResponse;
import com.klu.bookingservice.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/manager/revenue")
@PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
@Tag(name = "Manager Revenue Analytics", description = "Endpoints for viewing real-time booking fares and ticket statistics")
public class ManagerRevenueController {

    private final BookingService bookingService;

    public ManagerRevenueController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    @Operation(summary = "Calculate and return total bookings, tickets sold, and total revenue fare (MANAGER and ADMIN only)")
    public ResponseEntity<RevenueResponse> getRevenue() {
        RevenueResponse revenue = bookingService.getRevenueAnalytics();
        return ResponseEntity.ok(revenue);
    }
}
