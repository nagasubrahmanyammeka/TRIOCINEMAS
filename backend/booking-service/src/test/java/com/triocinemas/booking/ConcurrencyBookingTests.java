package com.triocinemas.booking;

import com.triocinemas.booking.dto.*;
import com.triocinemas.booking.entity.ShowSeatInventory;
import com.triocinemas.booking.repository.ShowSeatInventoryRepository;
import com.triocinemas.booking.service.BookingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ConcurrencyBookingTests {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private ShowSeatInventoryRepository inventoryRepository;

    /**
     * Test 1 & 2: High concurrency race condition test.
     * 10 concurrent threads attempt to reserve the EXACT same seat (Seat ID 10 for Show 1).
     * EXACTLY 1 must succeed with an active hold, and 9 must receive an exception / conflict.
     */
    @Test
    void testConcurrentHoldSameSeatExactlyOneSucceeds() throws InterruptedException {
        Long showId = 1L;
        Long targetSeatId = 10L;

        // Reset seat 10 to AVAILABLE first
        ShowSeatInventory seat = inventoryRepository.findAll().stream()
                .filter(s -> s.getShowId().equals(showId) && s.getSeatId().equals(targetSeatId))
                .findFirst()
                .orElse(null);

        if (seat != null) {
            seat.setStatus("AVAILABLE");
            seat.setHoldToken(null);
            seat.setHoldExpiresAt(null);
            seat.setBookingId(null);
            inventoryRepository.save(seat);
        }

        int threadCount = 10;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startLatch = new CountDownLatch(1);
        CountDownLatch endLatch = new CountDownLatch(threadCount);

        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger conflictCount = new AtomicInteger(0);
        List<String> holdTokens = Collections.synchronizedList(new ArrayList<>());

        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    startLatch.await(); // ensure all threads fire at the exact same millisecond
                    HoldRequest req = new HoldRequest(showId, List.of(targetSeatId));
                    HoldResponse resp = bookingService.holdSeats(req);
                    if (resp != null && resp.getHoldToken() != null) {
                        successCount.incrementAndGet();
                        holdTokens.add(resp.getHoldToken());
                    }
                } catch (IllegalStateException e) {
                    // Conflict expected for losing threads
                    conflictCount.incrementAndGet();
                } catch (Exception e) {
                    conflictCount.incrementAndGet();
                } finally {
                    endLatch.countDown();
                }
            });
        }

        // Fire all threads simultaneously
        startLatch.countDown();
        boolean completed = endLatch.await(15, TimeUnit.SECONDS);
        executor.shutdown();

        assertTrue(completed, "All threads should complete within timeout");
        assertEquals(1, successCount.get(), "EXACTLY ONE customer must successfully hold the contested seat");
        assertEquals(9, conflictCount.get(), "All other concurrent attempts must be rejected with conflict");
        assertEquals(1, holdTokens.size());
    }

    /**
     * Test 3: Multiple customers reserving DIFFERENT seats concurrently.
     * Both should succeed without blocking each other.
     */
    @Test
    void testConcurrentHoldDifferentSeatsBothSucceed() throws Exception {
        Long showId = 1L;
        Long seatA = 1L;
        Long seatB = 2L;

        // Reset seats 1 and 2
        for (Long sId : List.of(seatA, seatB)) {
            inventoryRepository.findAll().stream()
                    .filter(s -> s.getShowId().equals(showId) && s.getSeatId().equals(sId))
                    .findFirst()
                    .ifPresent(s -> {
                        s.setStatus("AVAILABLE");
                        s.setHoldToken(null);
                        s.setHoldExpiresAt(null);
                        s.setBookingId(null);
                        inventoryRepository.save(s);
                    });
        }

        ExecutorService executor = Executors.newFixedThreadPool(2);
        Future<HoldResponse> futureA = executor.submit(() -> bookingService.holdSeats(new HoldRequest(showId, List.of(seatA))));
        Future<HoldResponse> futureB = executor.submit(() -> bookingService.holdSeats(new HoldRequest(showId, List.of(seatB))));

        HoldResponse respA = futureA.get(5, TimeUnit.SECONDS);
        HoldResponse respB = futureB.get(5, TimeUnit.SECONDS);

        assertNotNull(respA);
        assertNotNull(respB);
        assertNotEquals(respA.getHoldToken(), respB.getHoldToken());
        executor.shutdown();
    }

    /**
     * Test 4: End-to-end booking confirmation and idempotency.
     */
    @Test
    void testEndToEndBookingAndIdempotentConfirmation() {
        Long showId = 2L;
        Long seatId = 20L;

        // Reset seat 20 for show 2
        inventoryRepository.findAll().stream()
                .filter(s -> s.getShowId().equals(showId) && s.getSeatId().equals(seatId))
                .findFirst()
                .ifPresent(s -> {
                    s.setStatus("AVAILABLE");
                    s.setHoldToken(null);
                    s.setHoldExpiresAt(null);
                    s.setBookingId(null);
                    inventoryRepository.save(s);
                });

        // 1. Hold seat
        HoldResponse hold = bookingService.holdSeats(new HoldRequest(showId, List.of(seatId)));
        assertNotNull(hold);
        assertNotNull(hold.getHoldToken());

        // 2. Create booking
        CreateBookingRequest createReq = new CreateBookingRequest();
        createReq.setShowId(showId);
        createReq.setHoldToken(hold.getHoldToken());
        createReq.setCouponCode("TRIO20");
        createReq.setIdempotencyKey("idemp-" + System.currentTimeMillis());

        BookingResponseDto booking = bookingService.createBooking(createReq, 3L, "customer@triocinemas.com");
        assertNotNull(booking);
        assertEquals("PENDING", booking.getStatus());
        assertTrue(booking.getDiscountAmount().compareTo(java.math.BigDecimal.ZERO) > 0);

        // 3. Confirm booking
        ConfirmBookingRequest confirmReq = new ConfirmBookingRequest();
        confirmReq.setPaymentMethod("DEMO_CARD");
        BookingResponseDto confirmed = bookingService.confirmBooking(booking.getId(), confirmReq, 3L, "CUSTOMER");
        assertEquals("CONFIRMED", confirmed.getStatus());

        // 4. Test Idempotency: Confirming again returns CONFIRMED safely without error
        BookingResponseDto reconfirmed = bookingService.confirmBooking(booking.getId(), confirmReq, 3L, "CUSTOMER");
        assertEquals("CONFIRMED", reconfirmed.getStatus());
        assertEquals(confirmed.getId(), reconfirmed.getId());

        // 5. Digital ticket generation
        DigitalTicketDto ticket = bookingService.getDigitalTicket(booking.getId(), 3L, "CUSTOMER");
        assertNotNull(ticket);
        assertEquals(booking.getBookingReference(), ticket.getBookingReference());
        assertNotNull(ticket.getQrCodePayload());
    }
}
