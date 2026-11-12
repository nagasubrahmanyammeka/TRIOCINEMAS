package com.triocinemas.booking.controller;

import com.triocinemas.booking.dto.*;
import com.triocinemas.booking.service.BookingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/holds")
    public ResponseEntity<?> holdSeats(
            @RequestBody HoldRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader
    ) {
        try {
            HoldResponse response = bookingService.holdSeats(request);
            return ResponseEntity.ok(response);
        } catch (IllegalStateException e) {
            // 409 Conflict: Seats already held or booked
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestBody CreateBookingRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Email", required = false) String userEmailHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        String userEmail = (userEmailHeader != null && !userEmailHeader.isBlank()) ? userEmailHeader : "customer@triocinemas.com";

        try {
            BookingResponseDto booking = bookingService.createBooking(request, userId, userEmail);
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<?> confirmBooking(
            @PathVariable Long id,
            @RequestBody ConfirmBookingRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Role", required = false) String roleHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        String role = (roleHeader != null) ? roleHeader : "CUSTOMER";

        try {
            return ResponseEntity.ok(bookingService.confirmBooking(id, request, userId, role));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Role", required = false) String roleHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        String role = (roleHeader != null) ? roleHeader : "CUSTOMER";

        try {
            return ResponseEntity.ok(bookingService.cancelBooking(id, userId, role));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Role", required = false) String roleHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        String role = (roleHeader != null) ? roleHeader : "CUSTOMER";

        try {
            return ResponseEntity.ok(bookingService.getBookingById(id, userId, role));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        return ResponseEntity.ok(bookingService.getMyBookings(userId));
    }

    @GetMapping("/{id}/ticket")
    public ResponseEntity<?> getDigitalTicket(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
            @RequestHeader(value = "X-User-Role", required = false) String roleHeader
    ) {
        Long userId = (userIdHeader != null && !userIdHeader.isBlank()) ? Long.parseLong(userIdHeader) : 3L;
        String role = (roleHeader != null) ? roleHeader : "CUSTOMER";

        try {
            return ResponseEntity.ok(bookingService.getDigitalTicket(id, userId, role));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<AdminStatsDto> getAdminStats() {
        return ResponseEntity.ok(bookingService.getAdminStats());
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<BookingResponseDto>> getAllBookings(
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }
}
