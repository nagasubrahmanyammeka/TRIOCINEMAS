package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.ShowRequest;
import com.klu.theaterservice.dto.ShowResponse;
import com.klu.theaterservice.entity.Show;
import com.klu.theaterservice.exception.InsufficientSeatsException;
import com.klu.theaterservice.exception.ShowNotFoundException;
import com.klu.theaterservice.repository.ShowRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShowServiceImplTest {

    @Mock
    private ShowRepository showRepository;

    @InjectMocks
    private ShowServiceImpl showService;

    private Show sampleShow;
    private ShowRequest showRequest;

    @BeforeEach
    void setUp() {
        sampleShow = new Show();
        sampleShow.setId(100L);
        sampleShow.setMovieId(1L);
        sampleShow.setTheaterId(10L);
        sampleShow.setScreenNumber(2);
        sampleShow.setShowDate(LocalDate.of(2026, 11, 1));
        sampleShow.setShowTime("18:30");
        sampleShow.setTicketPrice(250.0);
        sampleShow.setAvailableSeats(50);

        showRequest = new ShowRequest();
        showRequest.setMovieId(1L);
        showRequest.setTheaterId(10L);
        showRequest.setScreenNumber(2);
        showRequest.setShowDate(LocalDate.of(2026, 11, 1));
        showRequest.setShowTime("18:30");
        showRequest.setTicketPrice(250.0);
        showRequest.setAvailableSeats(50);
    }

    @Test
    @DisplayName("getAllShows: Returns all shows mapped to ShowResponse")
    void getAllShows_Success() {
        when(showRepository.findAll()).thenReturn(List.of(sampleShow));

        List<ShowResponse> shows = showService.getAllShows();

        assertEquals(1, shows.size());
        assertEquals(100L, shows.get(0).getId());
        assertEquals(1L, shows.get(0).getMovieId());
    }

    @Test
    @DisplayName("getShowById: Returns ShowResponse when found")
    void getShowById_Success() {
        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));

        ShowResponse response = showService.getShowById(100L);

        assertNotNull(response);
        assertEquals(100L, response.getId());
        assertEquals(50, response.getAvailableSeats());
    }

    @Test
    @DisplayName("getShowById: Throws ShowNotFoundException when not found")
    void getShowById_NotFound() {
        when(showRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ShowNotFoundException.class, () -> showService.getShowById(999L));
    }

    @Test
    @DisplayName("getShowsByMovieId: Returns shows for specific movie")
    void getShowsByMovieId_Success() {
        when(showRepository.findByMovieId(1L)).thenReturn(List.of(sampleShow));

        List<ShowResponse> shows = showService.getShowsByMovieId(1L);

        assertEquals(1, shows.size());
        assertEquals(1L, shows.get(0).getMovieId());
    }

    @Test
    @DisplayName("getShowsByTheaterId: Returns shows at specific theater")
    void getShowsByTheaterId_Success() {
        when(showRepository.findByTheaterId(10L)).thenReturn(List.of(sampleShow));

        List<ShowResponse> shows = showService.getShowsByTheaterId(10L);

        assertEquals(1, shows.size());
        assertEquals(10L, shows.get(0).getTheaterId());
    }

    @Test
    @DisplayName("addShow: Saves and returns new ShowResponse")
    void addShow_Success() {
        when(showRepository.save(any(Show.class))).thenAnswer(invocation -> {
            Show s = invocation.getArgument(0);
            s.setId(101L);
            return s;
        });

        ShowResponse response = showService.addShow(showRequest);

        assertNotNull(response);
        assertEquals(101L, response.getId());
        assertEquals(250.0, response.getTicketPrice());
        verify(showRepository, times(1)).save(any(Show.class));
    }

    @Test
    @DisplayName("updateShow: Updates properties of existing show")
    void updateShow_Success() {
        ShowRequest updateReq = new ShowRequest();
        updateReq.setMovieId(2L);
        updateReq.setTheaterId(10L);
        updateReq.setScreenNumber(3);
        updateReq.setShowDate(LocalDate.of(2026, 11, 2));
        updateReq.setShowTime("21:00");
        updateReq.setTicketPrice(300.0);
        updateReq.setAvailableSeats(45);

        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));
        when(showRepository.save(any(Show.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ShowResponse response = showService.updateShow(100L, updateReq);

        assertNotNull(response);
        assertEquals(2L, response.getMovieId());
        assertEquals(300.0, response.getTicketPrice());
        assertEquals(45, response.getAvailableSeats());
    }

    @Test
    @DisplayName("updateShow: Throws ShowNotFoundException when not found")
    void updateShow_NotFound() {
        when(showRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ShowNotFoundException.class, () -> showService.updateShow(999L, showRequest));
    }

    @Test
    @DisplayName("deleteShow: Deletes existing show")
    void deleteShow_Success() {
        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));
        doNothing().when(showRepository).delete(sampleShow);

        showService.deleteShow(100L);

        verify(showRepository, times(1)).delete(sampleShow);
    }

    @Test
    @DisplayName("decrementAvailableSeats: Decrements seat count when sufficient seats exist")
    void decrementAvailableSeats_Success() {
        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));
        when(showRepository.save(any(Show.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ShowResponse response = showService.decrementAvailableSeats(100L, 5);

        assertNotNull(response);
        assertEquals(45, response.getAvailableSeats());
    }

    @Test
    @DisplayName("decrementAvailableSeats: Throws InsufficientSeatsException when requested count exceeds available")
    void decrementAvailableSeats_InsufficientSeats() {
        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));

        assertThrows(InsufficientSeatsException.class, () -> showService.decrementAvailableSeats(100L, 100));
        verify(showRepository, never()).save(any(Show.class));
    }

    @Test
    @DisplayName("incrementAvailableSeats: Increments seat count on booking cancellation")
    void incrementAvailableSeats_Success() {
        when(showRepository.findById(100L)).thenReturn(Optional.of(sampleShow));
        when(showRepository.save(any(Show.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ShowResponse response = showService.incrementAvailableSeats(100L, 3);

        assertNotNull(response);
        assertEquals(53, response.getAvailableSeats());
    }
}
