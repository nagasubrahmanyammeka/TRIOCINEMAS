package com.triocinemas.show.repository;

import com.triocinemas.show.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByMovieId(Long movieId);
    List<Show> findByCinemaId(Long cinemaId);
    List<Show> findByMovieIdAndCinemaId(Long movieId, Long cinemaId);

    @Query("SELECT s FROM Show s WHERE s.screenId = :screenId AND s.status != 'CANCELLED' " +
           "AND ((s.startTime < :endTime AND s.endTime > :startTime))")
    List<Show> findOverlappingShows(
            @Param("screenId") Long screenId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    @Query("SELECT s FROM Show s WHERE (:movieId IS NULL OR s.movieId = :movieId) " +
           "AND (:cinemaId IS NULL OR s.cinemaId = :cinemaId) " +
           "ORDER BY s.startTime ASC")
    List<Show> findShowsFiltered(@Param("movieId") Long movieId, @Param("cinemaId") Long cinemaId);
}
