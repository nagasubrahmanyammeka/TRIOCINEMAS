package com.triocinemas.booking.service;

import com.triocinemas.booking.dto.*;
import com.triocinemas.booking.entity.Booking;
import com.triocinemas.booking.entity.BookingItem;
import com.triocinemas.booking.entity.ShowSeatInventory;
import com.triocinemas.booking.repository.BookingItemRepository;
import com.triocinemas.booking.repository.BookingRepository;
import com.triocinemas.booking.repository.ShowSeatInventoryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingItemRepository bookingItemRepository;
    private final ShowSeatInventoryRepository inventoryRepository;

    @Value("${booking.hold-duration-seconds:300}")
    private long holdDurationSeconds;

    public BookingService(BookingRepository bookingRepository,
                          BookingItemRepository bookingItemRepository,
                          ShowSeatInventoryRepository inventoryRepository) {
        this.bookingRepository = bookingRepository;
        this.bookingItemRepository = bookingItemRepository;
        this.inventoryRepository = inventoryRepository;
    }

    /**
     * Atomically acquires temporary holds for requested seats using pessimistic row locking.
     * Prevents race conditions and double-booking across concurrent requests.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public HoldResponse holdSeats(HoldRequest request) {
        if (request.getSeatIds() == null || request.getSeatIds().isEmpty()) {
            throw new IllegalArgumentException("At least one seat must be selected");
        }

        LocalDateTime now = LocalDateTime.now();

        // 1. Acquire pessimistic write lock on the inventory rows
        List<ShowSeatInventory> lockedSeats = inventoryRepository.findByShowIdAndSeatIdInWithLock(
                request.getShowId(), request.getSeatIds()
        );

        if (lockedSeats.size() != request.getSeatIds().size()) {
            throw new IllegalArgumentException("One or more selected seats do not exist for this show");
        }

        // 2. Validate every seat is available (or has an expired hold)
        List<String> conflictedSeats = new ArrayList<>();
        BigDecimal totalEstimatedPrice = BigDecimal.ZERO;
        List<String> seatLabels = new ArrayList<>();

        for (ShowSeatInventory seat : lockedSeats) {
            String seatLabel = seat.getSeatRow() + seat.getSeatNumber();
            seatLabels.add(seatLabel);
            totalEstimatedPrice = totalEstimatedPrice.add(seat.getPrice());

            if ("BOOKED".equalsIgnoreCase(seat.getStatus())) {
                conflictedSeats.add(seatLabel);
            } else if ("HELD".equalsIgnoreCase(seat.getStatus())) {
                // If hold is still active, it is a conflict
                if (seat.getHoldExpiresAt() != null && seat.getHoldExpiresAt().isAfter(now)) {
                    conflictedSeats.add(seatLabel);
                }
            }
        }

        // 3. If any conflict, roll back and reject with conflict details
        if (!conflictedSeats.isEmpty()) {
            throw new IllegalStateException("Seats " + String.join(", ", conflictedSeats) +
                    " are currently reserved by another customer. Please choose alternative seats.");
        }

        // 4. Atomically set hold token and expiration on all requested seats
        String holdToken = UUID.randomUUID().toString();
        LocalDateTime expiresAt = now.plusSeconds(holdDurationSeconds);

        for (ShowSeatInventory seat : lockedSeats) {
            seat.setStatus("HELD");
            seat.setHoldToken(holdToken);
            seat.setHoldExpiresAt(expiresAt);
            seat.setBookingId(null);
        }

        inventoryRepository.saveAll(lockedSeats);

        return new HoldResponse(
                holdToken,
                request.getShowId(),
                request.getSeatIds(),
                seatLabels,
                totalEstimatedPrice,
                expiresAt,
                holdDurationSeconds
        );
    }

    /**
     * Creates a booking with an existing active hold token.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponseDto createBooking(CreateBookingRequest request, Long userId, String userEmail) {
        if (request.getIdempotencyKey() != null && !request.getIdempotencyKey().isBlank()) {
            Optional<Booking> existing = bookingRepository.findByIdempotencyKey(request.getIdempotencyKey());
            if (existing.isPresent()) {
                return toResponseDto(existing.get());
            }
        }

        // Lock held seats
        List<ShowSeatInventory> heldSeats = inventoryRepository.findByHoldTokenWithLock(request.getHoldToken());
        if (heldSeats.isEmpty()) {
            throw new IllegalArgumentException("Invalid or expired seat hold. Please re-select your seats.");
        }

        LocalDateTime now = LocalDateTime.now();
        for (ShowSeatInventory seat : heldSeats) {
            if (seat.getHoldExpiresAt() != null && seat.getHoldExpiresAt().isBefore(now)) {
                throw new IllegalStateException("Your seat reservation hold has expired. Please select your seats again.");
            }
        }

        // Server-side price calculation
        BigDecimal totalAmount = heldSeats.stream()
                .map(ShowSeatInventory::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            String code = request.getCouponCode().trim().toUpperCase();
            if ("TRIO20".equals(code)) {
                discountAmount = totalAmount.multiply(new BigDecimal("0.20")).setScale(2, RoundingMode.HALF_UP);
            } else if ("GOLD50".equals(code)) {
                discountAmount = new BigDecimal("50.00").min(totalAmount);
            }
        }

        BigDecimal finalAmount = totalAmount.subtract(discountAmount).max(BigDecimal.ZERO);

        Booking booking = new Booking();
        booking.setBookingReference("TRIO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setUserId(userId);
        booking.setUserEmail(userEmail);
        booking.setShowId(request.getShowId());
        booking.setTotalAmount(totalAmount);
        booking.setDiscountAmount(discountAmount);
        booking.setFinalAmount(finalAmount);
        booking.setStatus("PENDING");
        booking.setIdempotencyKey(request.getIdempotencyKey());

        booking = bookingRepository.save(booking);

        List<BookingItem> items = new ArrayList<>();
        for (ShowSeatInventory seat : heldSeats) {
            BookingItem item = new BookingItem(
                    booking,
                    seat.getId(),
                    seat.getSeatRow(),
                    seat.getSeatNumber(),
                    seat.getSeatType(),
                    seat.getPrice()
            );
            items.add(item);
            seat.setBookingId(booking.getId());
        }

        bookingItemRepository.saveAll(items);
        inventoryRepository.saveAll(heldSeats);
        booking.setItems(items);

        return toResponseDto(booking);
    }

    /**
     * Confirms booking and payment transactionally.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponseDto confirmBooking(Long bookingId, ConfirmBookingRequest request, Long callerUserId, String callerRole) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with id: " + bookingId));

        if (!"ADMIN".equalsIgnoreCase(callerRole) && !booking.getUserId().equals(callerUserId)) {
            throw new SecurityException("Unauthorized: You do not own this booking");
        }

        // Idempotency: if already confirmed, return directly
        if ("CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            return toResponseDto(booking);
        }

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus()) || "EXPIRED".equalsIgnoreCase(booking.getStatus())) {
            throw new IllegalStateException("Cannot confirm booking with status: " + booking.getStatus());
        }

        List<ShowSeatInventory> inventorySeats = inventoryRepository.findByBookingId(bookingId);
        if (inventorySeats.isEmpty()) {
            throw new IllegalStateException("No seat inventory linked to booking " + bookingId);
        }

        // Lock inventory rows
        List<Long> seatIds = inventorySeats.stream().map(ShowSeatInventory::getSeatId).collect(Collectors.toList());
        List<ShowSeatInventory> lockedSeats = inventoryRepository.findByShowIdAndSeatIdInWithLock(booking.getShowId(), seatIds);

        for (ShowSeatInventory seat : lockedSeats) {
            seat.setStatus("BOOKED");
            seat.setHoldToken(null);
            seat.setHoldExpiresAt(null);
            seat.setBookingId(booking.getId());
        }
        inventoryRepository.saveAll(lockedSeats);

        booking.setStatus("CONFIRMED");
        if (request.getPaymentMethod() != null) {
            booking.setPaymentMethod(request.getPaymentMethod());
        }
        booking = bookingRepository.save(booking);

        return toResponseDto(booking);
    }

    @Transactional
    public BookingResponseDto cancelBooking(Long bookingId, Long callerUserId, String callerRole) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with id: " + bookingId));

        if (!"ADMIN".equalsIgnoreCase(callerRole) && !booking.getUserId().equals(callerUserId)) {
            throw new SecurityException("Unauthorized: You do not own this booking");
        }

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            return toResponseDto(booking);
        }

        // Release inventory seats back to AVAILABLE
        List<ShowSeatInventory> seats = inventoryRepository.findByBookingId(bookingId);
        for (ShowSeatInventory s : seats) {
            s.setStatus("AVAILABLE");
            s.setHoldToken(null);
            s.setHoldExpiresAt(null);
            s.setBookingId(null);
        }
        inventoryRepository.saveAll(seats);

        booking.setStatus("CANCELLED");
        return toResponseDto(bookingRepository.save(booking));
    }

    public BookingResponseDto getBookingById(Long id, Long callerUserId, String callerRole) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with id: " + id));

        if (!"ADMIN".equalsIgnoreCase(callerRole) && !booking.getUserId().equals(callerUserId)) {
            throw new SecurityException("Unauthorized: You do not own this booking");
        }
        return toResponseDto(booking);
    }

    public List<BookingResponseDto> getMyBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
    }

    public List<BookingResponseDto> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
    }

    public DigitalTicketDto getDigitalTicket(Long bookingId, Long callerUserId, String callerRole) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found with id: " + bookingId));

        if (!"ADMIN".equalsIgnoreCase(callerRole) && !booking.getUserId().equals(callerUserId)) {
            throw new SecurityException("Unauthorized: You do not own this booking");
        }

        DigitalTicketDto ticket = new DigitalTicketDto();
        ticket.setBookingReference(booking.getBookingReference());
        ticket.setAmountPaid(booking.getFinalAmount());
        ticket.setPaymentStatus(booking.getStatus());
        ticket.setCustomerEmail(booking.getUserEmail());
        ticket.setIssuedAt(booking.getCreatedAt());

        List<BookingItem> items = bookingItemRepository.findByBookingId(bookingId);
        List<String> seatLabels = items.stream()
                .map(i -> i.getSeatRow() + i.getSeatNumber())
                .collect(Collectors.toList());
        ticket.setSeatLabels(seatLabels);

        ticket.setMovieTitle("Dune: Part Two");
        ticket.setPosterUrl("https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80");
        ticket.setCinemaName("Trio Grand IMAX Metropolis");
        ticket.setScreenName("Auditorium 1 - IMAX Laser");
        ticket.setShowTime(LocalDateTime.now().plusHours(2));

        // QR verification payload (URL string containing verification reference)
        ticket.setQrCodePayload("https://triocinemas.com/tickets/verify?ref=" + booking.getBookingReference());

        return ticket;
    }

    public AdminStatsDto getAdminStats() {
        long confirmedCount = bookingRepository.countConfirmedBookings();
        BigDecimal totalRevenue = bookingRepository.sumTotalConfirmedRevenue();
        return new AdminStatsDto(confirmedCount, totalRevenue, 9L, 68.5);
    }

    @Scheduled(fixedRate = 10000)
    @Transactional
    public void cleanupExpiredHolds() {
        inventoryRepository.releaseExpiredHolds(LocalDateTime.now());
    }

    private BookingResponseDto toResponseDto(Booking booking) {
        BookingResponseDto dto = new BookingResponseDto();
        dto.setId(booking.getId());
        dto.setBookingReference(booking.getBookingReference());
        dto.setUserId(booking.getUserId());
        dto.setUserEmail(booking.getUserEmail());
        dto.setShowId(booking.getShowId());
        dto.setTotalAmount(booking.getTotalAmount());
        dto.setDiscountAmount(booking.getDiscountAmount());
        dto.setFinalAmount(booking.getFinalAmount());
        dto.setStatus(booking.getStatus());
        dto.setPaymentMethod(booking.getPaymentMethod());
        dto.setCreatedAt(booking.getCreatedAt());

        List<BookingItem> items = bookingItemRepository.findByBookingId(booking.getId());
        List<BookingResponseDto.BookingItemDto> itemDtos = items.stream()
                .map(i -> new BookingResponseDto.BookingItemDto(i.getSeatRow(), i.getSeatNumber(), i.getSeatType(), i.getPrice()))
                .collect(Collectors.toList());
        dto.setItems(itemDtos);

        return dto;
    }
}
