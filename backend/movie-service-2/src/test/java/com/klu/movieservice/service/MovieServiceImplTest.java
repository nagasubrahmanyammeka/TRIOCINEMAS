package com.klu.movieservice.service;

import com.klu.movieservice.dto.MovieRequest;
import com.klu.movieservice.dto.MovieResponse;
import com.klu.movieservice.entity.Movie;
import com.klu.movieservice.exception.MovieNotFoundException;
import com.klu.movieservice.repository.MovieRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovieServiceImplTest {

    @Mock
    private MovieRepository movieRepository;

    @InjectMocks
    private MovieServiceImpl movieService;

    private Movie sampleMovie;
    private MovieRequest movieRequest;

    @BeforeEach
    void setUp() {
        sampleMovie = new Movie();
        sampleMovie.setId(1L);
        sampleMovie.setTitle("Inception");
        sampleMovie.setDescription("Mind bending sci-fi");
        sampleMovie.setGenre("Sci-Fi");
        sampleMovie.setLanguage("English");
        sampleMovie.setDuration(148);
        sampleMovie.setReleaseDate(LocalDate.of(2010, 7, 16));
        sampleMovie.setRating(8.8);
        sampleMovie.setPosterUrl("http://example.com/inception.jpg");
        sampleMovie.setStatus("NOW_SHOWING");

        movieRequest = new MovieRequest();
        movieRequest.setTitle("Inception");
        movieRequest.setDescription("Mind bending sci-fi");
        movieRequest.setGenre("Sci-Fi");
        movieRequest.setLanguage("English");
        movieRequest.setDuration(148);
        movieRequest.setReleaseDate(LocalDate.of(2010, 7, 16));
        movieRequest.setRating(8.8);
        movieRequest.setPosterUrl("http://example.com/inception.jpg");
        movieRequest.setStatus("NOW_SHOWING");
    }

    @Test
    @DisplayName("getAllMovies: Returns all movies mapped to MovieResponse list")
    void getAllMovies_Success() {
        Movie movie2 = new Movie();
        movie2.setId(2L);
        movie2.setTitle("Interstellar");
        movie2.setGenre("Sci-Fi");
        movie2.setDuration(169);

        when(movieRepository.findAll()).thenReturn(Arrays.asList(sampleMovie, movie2));

        List<MovieResponse> result = movieService.getAllMovies();

        assertEquals(2, result.size());
        assertEquals("Inception", result.get(0).getTitle());
        assertEquals("Interstellar", result.get(1).getTitle());
        verify(movieRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("getMovieById: Returns MovieResponse when found")
    void getMovieById_Success() {
        when(movieRepository.findById(1L)).thenReturn(Optional.of(sampleMovie));

        MovieResponse result = movieService.getMovieById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Inception", result.getTitle());
    }

    @Test
    @DisplayName("getMovieById: Throws MovieNotFoundException when not found")
    void getMovieById_NotFound() {
        when(movieRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(MovieNotFoundException.class, () -> movieService.getMovieById(99L));
    }

    @Test
    @DisplayName("addMovie: Persists and returns MovieResponse")
    void addMovie_Success() {
        when(movieRepository.save(any(Movie.class))).thenAnswer(invocation -> {
            Movie m = invocation.getArgument(0);
            m.setId(10L);
            return m;
        });

        MovieResponse result = movieService.addMovie(movieRequest);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals("Inception", result.getTitle());
        verify(movieRepository, times(1)).save(any(Movie.class));
    }

    @Test
    @DisplayName("updateMovie: Updates properties and saves existing movie")
    void updateMovie_Success() {
        MovieRequest updateReq = new MovieRequest();
        updateReq.setTitle("Inception Re-release");
        updateReq.setGenre("Sci-Fi/Action");
        updateReq.setLanguage("English");
        updateReq.setDuration(150);
        updateReq.setRating(9.0);
        updateReq.setStatus("UPCOMING");

        when(movieRepository.findById(1L)).thenReturn(Optional.of(sampleMovie));
        when(movieRepository.save(any(Movie.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MovieResponse result = movieService.updateMovie(1L, updateReq);

        assertNotNull(result);
        assertEquals("Inception Re-release", result.getTitle());
        assertEquals("Sci-Fi/Action", result.getGenre());
        assertEquals("UPCOMING", result.getStatus());
        verify(movieRepository, times(1)).save(sampleMovie);
    }

    @Test
    @DisplayName("updateMovie: Throws MovieNotFoundException when movie does not exist")
    void updateMovie_NotFound() {
        when(movieRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(MovieNotFoundException.class, () -> movieService.updateMovie(99L, movieRequest));
        verify(movieRepository, never()).save(any(Movie.class));
    }

    @Test
    @DisplayName("deleteMovie: Deletes movie successfully")
    void deleteMovie_Success() {
        when(movieRepository.findById(1L)).thenReturn(Optional.of(sampleMovie));
        doNothing().when(movieRepository).delete(sampleMovie);

        movieService.deleteMovie(1L);

        verify(movieRepository, times(1)).delete(sampleMovie);
    }

    @Test
    @DisplayName("deleteMovie: Throws MovieNotFoundException when movie does not exist")
    void deleteMovie_NotFound() {
        when(movieRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(MovieNotFoundException.class, () -> movieService.deleteMovie(99L));
        verify(movieRepository, never()).delete(any(Movie.class));
    }
}
