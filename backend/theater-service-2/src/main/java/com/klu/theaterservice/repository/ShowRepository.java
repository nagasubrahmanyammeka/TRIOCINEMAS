package com.klu.theaterservice.repository;

import com.klu.theaterservice.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {

    List<Show> findByMovieId(Long movieId);

    List<Show> findByTheaterId(Long theaterId);

    List<Show> findByMovieIdAndShowDate(Long movieId, LocalDate showDate);
}
