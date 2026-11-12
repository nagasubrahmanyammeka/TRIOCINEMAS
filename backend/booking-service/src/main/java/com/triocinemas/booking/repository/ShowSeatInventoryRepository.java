package com.triocinemas.booking.repository;

import com.triocinemas.booking.entity.ShowSeatInventory;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShowSeatInventoryRepository extends JpaRepository<ShowSeatInventory, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ShowSeatInventory s WHERE s.showId = :showId AND s.seatId IN :seatIds ORDER BY s.id ASC")
    List<ShowSeatInventory> findByShowIdAndSeatIdInWithLock(
            @Param("showId") Long showId,
            @Param("seatIds") List<Long> seatIds
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ShowSeatInventory s WHERE s.holdToken = :holdToken ORDER BY s.id ASC")
    List<ShowSeatInventory> findByHoldTokenWithLock(@Param("holdToken") String holdToken);

    List<ShowSeatInventory> findByHoldToken(String holdToken);

    List<ShowSeatInventory> findByBookingId(Long bookingId);

    @Modifying
    @Query("UPDATE ShowSeatInventory s SET s.status = 'AVAILABLE', s.holdToken = null, s.holdExpiresAt = null " +
           "WHERE s.status = 'HELD' AND s.holdExpiresAt < :now")
    int releaseExpiredHolds(@Param("now") LocalDateTime now);
}
