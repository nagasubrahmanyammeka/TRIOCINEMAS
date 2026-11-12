package com.triocinemas.show.repository;

import com.triocinemas.show.entity.ShowSeatInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowSeatInventoryRepository extends JpaRepository<ShowSeatInventory, Long> {
    List<ShowSeatInventory> findByShowIdOrderBySeatRowAscSeatNumberAsc(Long showId);

    @Modifying
    @Query("UPDATE ShowSeatInventory s SET s.status = 'AVAILABLE', s.holdToken = null, s.holdExpiresAt = null " +
           "WHERE s.status = 'HELD' AND s.holdExpiresAt < :now")
    int releaseExpiredHolds(@Param("now") LocalDateTime now);
}
