package com.triocinemas.movie;

import com.triocinemas.movie.entity.Movie;
import com.triocinemas.movie.service.MovieService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class MovieServiceTests {

    @Autowired
    private MovieService movieService;

    @Test
    void testGetNowShowingMovies() {
        List<Movie> nowShowing = movieService.getNowShowing();
        assertNotNull(nowShowing);
        assertFalse(nowShowing.isEmpty());
        assertTrue(nowShowing.stream().allMatch(m -> "NOW_SHOWING".equals(m.getStatus())));
    }

    @Test
    void testGetComingSoonMovies() {
        List<Movie> comingSoon = movieService.getComingSoon();
        assertNotNull(comingSoon);
        assertFalse(comingSoon.isEmpty());
        assertTrue(comingSoon.stream().allMatch(m -> "COMING_SOON".equals(m.getStatus())));
    }

    @Test
    void testSearchMovie() {
        List<Movie> results = movieService.getAllMovies(null, null, null, "Dune");
        assertNotNull(results);
        assertFalse(results.isEmpty());
        assertTrue(results.get(0).getTitle().contains("Dune"));
    }
}
