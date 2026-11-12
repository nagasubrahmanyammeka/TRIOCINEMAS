package com.triocinemas.show.repository;

import com.triocinemas.show.entity.PhysicalSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PhysicalSeatRepository extends JpaRepository<PhysicalSeat, Long> {
    List<PhysicalSeat> findByScreenIdOrderBySeatRowAscSeatNumberAsc(Long screenId);
}
