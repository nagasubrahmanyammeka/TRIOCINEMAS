package com.triocinemas.booking.repository;

import com.triocinemas.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingReference(String bookingReference);
    Optional<Booking> findByIdempotencyKey(String idempotencyKey);
    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Booking> findByShowId(Long showId);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = 'CONFIRMED'")
    long countConfirmedBookings();

    @Query("SELECT COALESCE(SUM(b.finalAmount), 0) FROM Booking b WHERE b.status = 'CONFIRMED'")
    BigDecimal sumTotalConfirmedRevenue();
}
