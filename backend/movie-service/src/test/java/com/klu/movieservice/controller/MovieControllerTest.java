package com.klu.movieservice.controller;

import com.klu.movieservice.dto.MovieRequest;
import com.klu.movieservice.dto.MovieResponse;
import com.klu.movieservice.service.MovieService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovieControllerTest {

    @Mock
    private MovieService movieService;

    @InjectMocks
    private MovieController movieController;

    private MovieResponse sampleResponse;
    private MovieRequest movieRequest;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(movieController, "serverPort", "8002");
        ReflectionTestUtils.setField(movieController, "serviceName", "MOVIE-SERVICE");

        sampleResponse = new MovieResponse(
                1L, "Avatar", "Sci-Fi epic", "Sci-Fi", "English", 162,
                LocalDate.of(2009, 12, 18), 7.9, "http://example.com/avatar.jpg", "NOW_SHOWING"
        );

        movieRequest = new MovieRequest();
        movieRequest.setTitle("Avatar");
        movieRequest.setDescription("Sci-Fi epic");
        movieRequest.setGenre("Sci-Fi");
        movieRequest.setLanguage("English");
        movieRequest.setDuration(162);
    }

    @Test
    @DisplayName("getInstanceDetails: Returns service name and port")
    void getInstanceDetails_Success() {
        ResponseEntity<Map<String, String>> response = movieController.getInstanceDetails();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("MOVIE-SERVICE", response.getBody().get("service"));
        assertEquals("8002", response.getBody().get("port"));
    }

    @Test
    @DisplayName("getAllMovies: Returns 200 OK with movie list")
    void getAllMovies_Success() {
        when(movieService.getAllMovies()).thenReturn(List.of(sampleResponse));

        ResponseEntity<List<MovieResponse>> response = movieController.getAllMovies();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        assertEquals("Avatar", response.getBody().get(0).getTitle());
        verify(movieService, times(1)).getAllMovies();
    }

    @Test
    @DisplayName("getMovieById: Returns 200 OK with movie details")
    void getMovieById_Success() {
        when(movieService.getMovieById(1L)).thenReturn(sampleResponse);

        ResponseEntity<MovieResponse> response = movieController.getMovieById(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1L, response.getBody().getId());
        verify(movieService, times(1)).getMovieById(1L);
    }

    @Test
    @DisplayName("addMovie: Returns 201 CREATED with created movie")
    void addMovie_Success() {
        when(movieService.addMovie(movieRequest)).thenReturn(sampleResponse);

        ResponseEntity<MovieResponse> response = movieController.addMovie(movieRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals("Avatar", response.getBody().getTitle());
        verify(movieService, times(1)).addMovie(movieRequest);
    }

    @Test
    @DisplayName("updateMovie: Returns 200 OK with updated movie")
    void updateMovie_Success() {
        when(movieService.updateMovie(1L, movieRequest)).thenReturn(sampleResponse);

        ResponseEntity<MovieResponse> response = movieController.updateMovie(1L, movieRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Avatar", response.getBody().getTitle());
        verify(movieService, times(1)).updateMovie(1L, movieRequest);
    }

    @Test
    @DisplayName("deleteMovie: Returns 204 NO_CONTENT on deletion")
    void deleteMovie_Success() {
        doNothing().when(movieService).deleteMovie(1L);

        ResponseEntity<Void> response = movieController.deleteMovie(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        verify(movieService, times(1)).deleteMovie(1L);
    }
}
