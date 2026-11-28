package com.klu.bookingservice.repository;

import com.klu.bookingservice.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByBookingDateDesc(Long userId);

    List<Booking> findByShowId(Long showId);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' OR b.status = 'CONFIRMED'")
    long countConfirmedBookings();

    @Query("SELECT COALESCE(SUM(b.numberOfTickets), 0) FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' OR b.status = 'CONFIRMED'")
    long sumConfirmedTickets();

    @Query("SELECT COALESCE(SUM(b.totalFare), 0.0) FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' OR b.status = 'CONFIRMED'")
    Double sumConfirmedTotalFare();
}
