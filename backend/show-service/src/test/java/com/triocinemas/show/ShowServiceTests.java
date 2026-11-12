package com.triocinemas.show;

import com.triocinemas.show.dto.SeatLayoutDto;
import com.triocinemas.show.dto.ShowResponseDto;
import com.triocinemas.show.entity.Show;
import com.triocinemas.show.service.ShowService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ShowServiceTests {

    @Autowired
    private ShowService showService;

    @Test
    void testGetShowAndSeats() {
        List<ShowResponseDto> shows = showService.getShows(null, null);
        assertNotNull(shows);
        assertFalse(shows.isEmpty());

        Long firstShowId = shows.get(0).getId();
        List<SeatLayoutDto> seats = showService.getShowSeats(firstShowId);
        assertNotNull(seats);
        assertFalse(seats.isEmpty());
        // Verify each seat has row and number
        assertNotNull(seats.get(0).getSeatRow());
        assertNotNull(seats.get(0).getSeatNumber());
    }

    @Test
    void testShowOverlapConflictDetected() {
        Show conflictingShow = new Show();
        conflictingShow.setMovieId(1L);
        conflictingShow.setCinemaId(1L);
        conflictingShow.setScreenId(1L);
        // Overlaps with Show 1 (14:30 - 17:16)
        conflictingShow.setStartTime(LocalDateTime.now().toLocalDate().atTime(15, 0));
        conflictingShow.setEndTime(LocalDateTime.now().toLocalDate().atTime(17, 0));

        assertThrows(IllegalStateException.class, () -> showService.createShow(conflictingShow));
    }
}
