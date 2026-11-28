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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class BookingServiceImpl implements BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingServiceImpl.class);

    private final BookingRepository bookingRepository;
    private final RestTemplate restTemplate;

    public BookingServiceImpl(BookingRepository bookingRepository, RestTemplate restTemplate) {
        this.bookingRepository = bookingRepository;
        this.restTemplate = restTemplate;
    }

    @Override
    public BookingResponse createBooking(BookingRequest request, Long authenticatedUserId) {
        Long finalUserId = (request.getUserId() != null) ? request.getUserId() : authenticatedUserId;
        if (finalUserId == null) {
            finalUserId = 1L; // Fallback default if anonymous test
        }

        Double ticketPrice = 250.0;
        Long movieId = request.getMovieId() != null ? request.getMovieId() : 1L;
        Long theaterId = request.getTheaterId() != null ? request.getTheaterId() : 1L;

        // Verify and decrement seats from Theater/Show Service via Eureka
        try {
            String showUrl = "http://THEATER-SERVICE/api/shows/" + request.getShowId();
            ShowSummaryDto show = restTemplate.getForObject(showUrl, ShowSummaryDto.class);

            if (show != null) {
                movieId = show.getMovieId();
                theaterId = show.getTheaterId();
                if (show.getTicketPrice() != null) {
                    ticketPrice = show.getTicketPrice();
                }

                if (show.getAvailableSeats() != null && show.getAvailableSeats() < request.getNumberOfTickets()) {
                    throw new InsufficientSeatsException("Requested " + request.getNumberOfTickets() +
                            " tickets, but only " + show.getAvailableSeats() + " seats are available.");
                }

                // Decrement seats in Theater Service
                String decrementUrl = "http://THEATER-SERVICE/api/shows/" + request.getShowId() +
                        "/decrement-seats?count=" + request.getNumberOfTickets();
                restTemplate.put(decrementUrl, null);
            }
        } catch (InsufficientSeatsException e) {
            throw e;
        } catch (Exception e) {
            log.warn("Could not communicate with THEATER-SERVICE (standalone mode or offline): {}", e.getMessage());
        }

        Double totalFare = request.getNumberOfTickets() * ticketPrice;

        Booking booking = new Booking();
        booking.setUserId(finalUserId);
        booking.setMovieId(movieId);
        booking.setTheaterId(theaterId);
        booking.setShowId(request.getShowId());
        booking.setNumberOfTickets(request.getNumberOfTickets());
        booking.setTicketPrice(ticketPrice);
        booking.setTotalFare(totalFare);
        booking.setBookingDate(LocalDateTime.now());
        booking.setBookingStatus("CONFIRMED");

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));
        return mapToResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserIdOrderByBookingDateDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public BookingResponse cancelBooking(Long id, Long authenticatedUserId, boolean isAdmin) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id: " + id));

        if (!isAdmin && authenticatedUserId != null && !booking.getUserId().equals(authenticatedUserId)) {
            throw new AccessDeniedException("You do not have permission to cancel this booking");
        }

        if ("CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new BookingException("Booking is already cancelled");
        }

        booking.setBookingStatus("CANCELLED");
        booking.setStatus("CANCELLED");
        Booking updated = bookingRepository.save(booking);

        // Restore seats in Theater/Show Service
        try {
            String restoreUrl = "http://THEATER-SERVICE/api/shows/" + booking.getShowId() +
                    "/increment-seats?count=" + booking.getNumberOfTickets();
            restTemplate.put(restoreUrl, null);
        } catch (Exception e) {
            log.warn("Could not notify THEATER-SERVICE to restore seats: {}", e.getMessage());
        }

        return mapToResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public RevenueResponse getRevenueAnalytics() {
        long totalBookings = bookingRepository.countConfirmedBookings();
        long totalTickets = bookingRepository.sumConfirmedTickets();
        Double totalFare = bookingRepository.sumConfirmedTotalFare();

        return new RevenueResponse(
                totalBookings,
                totalTickets,
                totalFare != null ? totalFare : 0.0
        );
    }

    private BookingResponse mapToResponse(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getUserId(),
                booking.getMovieId(),
                booking.getTheaterId(),
                booking.getShowId(),
                booking.getNumberOfTickets(),
                booking.getTicketPrice(),
                booking.getTotalFare(),
                booking.getBookingDate(),
                booking.getBookingStatus()
        );
    }
}
