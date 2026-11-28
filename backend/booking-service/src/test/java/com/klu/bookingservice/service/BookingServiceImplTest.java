package com.klu.bookingservice.service;

import com.klu.bookingservice.dto.BookingRequest;
import com.klu.bookingservice.dto.BookingResponse;
import com.klu.bookingservice.dto.RevenueResponse;
import com.klu.bookingservice.dto.ShowSummaryDto;
import com.klu.bookingservice.entity.Booking;
import com.klu.bookingservice.exception.BookingException;
import com.klu.bookingservice.exception.BookingNotFoundException;
import com.klu.bookingservice.exception.InsufficientSeatsException;
import com.klu.bookingservice.repository.BookingRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceImplTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private BookingServiceImpl bookingService;

    private BookingRequest request;
    private Booking booking;
    private ShowSummaryDto show;

    @BeforeEach
    void setUp() {

        request = new BookingRequest(
                1L, 10L, 20L, 100L, 2
        );

        booking = new Booking(
                1L,
                1L,
                10L,
                20L,
                100L,
                2,
                300.0,
                600.0,
                java.time.LocalDateTime.now(),
                "CONFIRMED"
        );

        show = new ShowSummaryDto();
        show.setId(100L);
        show.setMovieId(10L);
        show.setTheaterId(20L);
        show.setTicketPrice(300.0);
        show.setAvailableSeats(50);
    }

    // 1. Test successful booking creation
    @Test
    void testCreateBookingSuccess() {

        when(restTemplate.getForObject(
                anyString(), eq(ShowSummaryDto.class)))
                .thenReturn(show);

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> {
                    Booking saved = invocation.getArgument(0);
                    saved.setId(1L);
                    return saved;
                });

        BookingResponse response =
                bookingService.createBooking(request, 1L);

        assertNotNull(response);
        assertEquals(1L, response.getUserId());
        assertEquals(10L, response.getMovieId());
        assertEquals(20L, response.getTheaterId());
        assertEquals(100L, response.getShowId());
        assertEquals(2, response.getNumberOfTickets());
        assertEquals(300.0, response.getTicketPrice());
        assertEquals(600.0, response.getTotalFare());
        assertEquals("CONFIRMED", response.getBookingStatus());

        verify(bookingRepository, times(1))
                .save(any(Booking.class));

        verify(restTemplate, times(1))
                .put(contains("/decrement-seats"), isNull());
    }

    // 2. Test booking when seats are insufficient
    @Test
    void testCreateBookingInsufficientSeats() {

        show.setAvailableSeats(1);

        when(restTemplate.getForObject(
                anyString(), eq(ShowSummaryDto.class)))
                .thenReturn(show);

        assertThrows(
                InsufficientSeatsException.class,
                () -> bookingService.createBooking(request, 1L)
        );

        verify(bookingRepository, never()).save(any());
    }

    // 3. Test booking when Theater Service is unavailable
    @Test
    void testCreateBookingWhenTheaterServiceUnavailable() {

        when(restTemplate.getForObject(
                anyString(), eq(ShowSummaryDto.class)))
                .thenThrow(new RuntimeException("Service unavailable"));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response =
                bookingService.createBooking(request, 1L);

        assertNotNull(response);
        assertEquals(250.0, response.getTicketPrice());
        assertEquals(500.0, response.getTotalFare());
        assertEquals("CONFIRMED", response.getBookingStatus());

        verify(bookingRepository).save(any(Booking.class));
    }

    // 4. Test get booking by ID
    @Test
    void testGetBookingByIdSuccess() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        BookingResponse response =
                bookingService.getBookingById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals(1L, response.getUserId());
        assertEquals(600.0, response.getTotalFare());
    }

    // 5. Test booking not found
    @Test
    void testGetBookingByIdNotFound() {

        when(bookingRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                BookingNotFoundException.class,
                () -> bookingService.getBookingById(99L)
        );
    }

    // 6. Test get bookings by user ID
    @Test
    void testGetBookingsByUserIdSuccess() {

        Booking secondBooking = new Booking(
                2L, 1L, 11L, 21L, 101L,
                1, 250.0, 250.0,
                java.time.LocalDateTime.now(),
                "CONFIRMED"
        );

        when(bookingRepository.findByUserIdOrderByBookingDateDesc(1L))
                .thenReturn(Arrays.asList(booking, secondBooking));

        var response =
                bookingService.getBookingsByUserId(1L);

        assertEquals(2, response.size());
        assertEquals(1L, response.get(0).getUserId());

        verify(bookingRepository)
                .findByUserIdOrderByBookingDateDesc(1L);
    }

    // 7. Test get bookings when user has no bookings
    @Test
    void testGetBookingsByUserIdEmpty() {

        when(bookingRepository.findByUserIdOrderByBookingDateDesc(5L))
                .thenReturn(Collections.emptyList());

        var response =
                bookingService.getBookingsByUserId(5L);

        assertNotNull(response);
        assertTrue(response.isEmpty());
    }

    // 8. Test successful cancellation by booking owner
    @Test
    void testCancelBookingSuccess() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response =
                bookingService.cancelBooking(1L, 1L, false);

        assertNotNull(response);
        assertEquals("CANCELLED", response.getBookingStatus());

        verify(bookingRepository).save(booking);

        verify(restTemplate).put(
                contains("/increment-seats"), isNull()
        );
    }

    // 9. Test cancellation by admin
    @Test
    void testCancelBookingByAdmin() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response =
                bookingService.cancelBooking(1L, 999L, true);

        assertEquals("CANCELLED", response.getBookingStatus());

        verify(bookingRepository).save(booking);
    }

    // 10. Test unauthorized cancellation
    @Test
    void testCancelBookingUnauthorized() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        assertThrows(
                AccessDeniedException.class,
                () -> bookingService.cancelBooking(1L, 999L, false)
        );

        verify(bookingRepository, never()).save(any());
    }

    // 11. Test cancelling an already cancelled booking
    @Test
    void testCancelAlreadyCancelledBooking() {

        booking.setBookingStatus("CANCELLED");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        assertThrows(
                BookingException.class,
                () -> bookingService.cancelBooking(1L, 1L, false)
        );

        verify(bookingRepository, never()).save(any());
    }

    // 12. Test cancellation when booking does not exist
    @Test
    void testCancelBookingNotFound() {

        when(bookingRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                BookingNotFoundException.class,
                () -> bookingService.cancelBooking(99L, 1L, false)
        );
    }

    // 13. Test revenue analytics
    @Test
    void testGetRevenueAnalyticsSuccess() {

        when(bookingRepository.countConfirmedBookings())
                .thenReturn(10L);

        when(bookingRepository.sumConfirmedTickets())
                .thenReturn(25L);

        when(bookingRepository.sumConfirmedTotalFare())
                .thenReturn(6250.0);

        RevenueResponse response =
                bookingService.getRevenueAnalytics();

        assertEquals(10L, response.getTotalBookings());
        assertEquals(25L, response.getTotalTickets());
        assertEquals(6250.0, response.getTotalFare());
    }

    // 14. Test revenue when total fare is null
    @Test
    void testGetRevenueAnalyticsNullFare() {

        when(bookingRepository.countConfirmedBookings())
                .thenReturn(0L);

        when(bookingRepository.sumConfirmedTickets())
                .thenReturn(0L);

        when(bookingRepository.sumConfirmedTotalFare())
                .thenReturn(null);

        RevenueResponse response =
                bookingService.getRevenueAnalytics();

        assertEquals(0L, response.getTotalBookings());
        assertEquals(0L, response.getTotalTickets());
        assertEquals(0.0, response.getTotalFare());
    }
}