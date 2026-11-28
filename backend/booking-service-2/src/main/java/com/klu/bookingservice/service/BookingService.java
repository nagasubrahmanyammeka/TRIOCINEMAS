package com.klu.bookingservice.service;

import com.klu.bookingservice.dto.BookingRequest;
import com.klu.bookingservice.dto.BookingResponse;
import com.klu.bookingservice.dto.RevenueResponse;

import java.util.List;

public interface BookingService {

    BookingResponse createBooking(BookingRequest request, Long authenticatedUserId);

    BookingResponse getBookingById(Long id);

    List<BookingResponse> getBookingsByUserId(Long userId);

    BookingResponse cancelBooking(Long id, Long authenticatedUserId, boolean isAdmin);

    RevenueResponse getRevenueAnalytics();
}
