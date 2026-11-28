package com.klu.theaterservice.controller;

import com.klu.theaterservice.dto.ShowRequest;
import com.klu.theaterservice.dto.ShowResponse;
import com.klu.theaterservice.service.ShowService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShowControllerTest {

    @Mock
    private ShowService showService;

    @InjectMocks
    private ShowController showController;

    private ShowResponse sampleResponse;
    private ShowRequest sampleRequest;

    @BeforeEach
    void setUp() {
        sampleResponse = new ShowResponse(
                50L, 1L, 10L, 1, LocalDate.of(2026, 11, 1), "19:00", 200.0, 100
        );

        sampleRequest = new ShowRequest();
        sampleRequest.setMovieId(1L);
        sampleRequest.setTheaterId(10L);
        sampleRequest.setTicketPrice(200.0);
        sampleRequest.setAvailableSeats(100);
    }

    @Test
    @DisplayName("getAllShows: Returns 200 OK with show list")
    void getAllShows_Success() {
        when(showService.getAllShows()).thenReturn(List.of(sampleResponse));

        ResponseEntity<List<ShowResponse>> response = showController.getAllShows();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(showService, times(1)).getAllShows();
    }

    @Test
    @DisplayName("getShowById: Returns 200 OK with show details")
    void getShowById_Success() {
        when(showService.getShowById(50L)).thenReturn(sampleResponse);

        ResponseEntity<ShowResponse> response = showController.getShowById(50L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(50L, response.getBody().getId());
        verify(showService, times(1)).getShowById(50L);
    }

    @Test
    @DisplayName("getShowsByMovieId: Returns 200 OK with shows for movie")
    void getShowsByMovieId_Success() {
        when(showService.getShowsByMovieId(1L)).thenReturn(List.of(sampleResponse));

        ResponseEntity<List<ShowResponse>> response = showController.getShowsByMovieId(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(showService, times(1)).getShowsByMovieId(1L);
    }

    @Test
    @DisplayName("getShowsByTheaterId: Returns 200 OK with shows for theater")
    void getShowsByTheaterId_Success() {
        when(showService.getShowsByTheaterId(10L)).thenReturn(List.of(sampleResponse));

        ResponseEntity<List<ShowResponse>> response = showController.getShowsByTheaterId(10L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(showService, times(1)).getShowsByTheaterId(10L);
    }

    @Test
    @DisplayName("addShow: Returns 201 CREATED with created show")
    void addShow_Success() {
        when(showService.addShow(sampleRequest)).thenReturn(sampleResponse);

        ResponseEntity<ShowResponse> response = showController.addShow(sampleRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(50L, response.getBody().getId());
        verify(showService, times(1)).addShow(sampleRequest);
    }

    @Test
    @DisplayName("updateShow: Returns 200 OK with updated show")
    void updateShow_Success() {
        when(showService.updateShow(50L, sampleRequest)).thenReturn(sampleResponse);

        ResponseEntity<ShowResponse> response = showController.updateShow(50L, sampleRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(50L, response.getBody().getId());
        verify(showService, times(1)).updateShow(50L, sampleRequest);
    }

    @Test
    @DisplayName("deleteShow: Returns 204 NO_CONTENT on deletion")
    void deleteShow_Success() {
        doNothing().when(showService).deleteShow(50L);

        ResponseEntity<Void> response = showController.deleteShow(50L);

        assertNotNull(response);
        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        verify(showService, times(1)).deleteShow(50L);
    }

    @Test
    @DisplayName("decrementSeats: Decrements seats and returns 200 OK")
    void decrementSeats_Success() {
        ShowResponse updated = new ShowResponse(
                50L, 1L, 10L, 1, LocalDate.of(2026, 11, 1), "19:00", 200.0, 98
        );
        when(showService.decrementAvailableSeats(50L, 2)).thenReturn(updated);

        ResponseEntity<ShowResponse> response = showController.decrementSeats(50L, 2);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(98, response.getBody().getAvailableSeats());
        verify(showService, times(1)).decrementAvailableSeats(50L, 2);
    }

    @Test
    @DisplayName("incrementSeats: Increments seats and returns 200 OK")
    void incrementSeats_Success() {
        ShowResponse updated = new ShowResponse(
                50L, 1L, 10L, 1, LocalDate.of(2026, 11, 1), "19:00", 200.0, 102
        );
        when(showService.incrementAvailableSeats(50L, 2)).thenReturn(updated);

        ResponseEntity<ShowResponse> response = showController.incrementSeats(50L, 2);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(102, response.getBody().getAvailableSeats());
        verify(showService, times(1)).incrementAvailableSeats(50L, 2);
    }
}
