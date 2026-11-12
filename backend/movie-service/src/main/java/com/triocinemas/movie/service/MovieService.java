package com.triocinemas.movie.service;

import com.triocinemas.movie.entity.Movie;
import com.triocinemas.movie.repository.MovieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> getAllMovies(String status, String genre, String language, String search) {
        if (search != null && !search.isBlank()) {
            return movieRepository.searchMovies(search.trim());
        }
        if (status != null && !status.isBlank()) {
            return movieRepository.findByStatus(status.toUpperCase());
        }
        if (genre != null && !genre.isBlank()) {
            return movieRepository.findByGenreContainingIgnoreCase(genre.trim());
        }
        if (language != null && !language.isBlank()) {
            return movieRepository.findByLanguageIgnoreCase(language.trim());
        }
        return movieRepository.findAll();
    }

    public Movie getMovieById(Long id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Movie not found with id: " + id));
    }

    public List<Movie> getNowShowing() {
        return movieRepository.findByStatus("NOW_SHOWING");
    }

    public List<Movie> getComingSoon() {
        return movieRepository.findByStatus("COMING_SOON");
    }

    @Transactional
    public Movie createMovie(Movie movie) {
        return movieRepository.save(movie);
    }

    @Transactional
    public Movie updateMovie(Long id, Movie updated) {
        Movie existing = getMovieById(id);
        existing.setTitle(updated.getTitle());
        existing.setSynopsis(updated.getSynopsis());
        existing.setPosterUrl(updated.getPosterUrl());
        existing.setBackdropUrl(updated.getBackdropUrl());
        existing.setTrailerUrl(updated.getTrailerUrl());
        existing.setDurationMins(updated.getDurationMins());
        existing.setReleaseDate(updated.getReleaseDate());
        existing.setLanguage(updated.getLanguage());
        existing.setGenre(updated.getGenre());
        existing.setRating(updated.getRating());
        existing.setStatus(updated.getStatus());
        existing.setCastMembers(updated.getCastMembers());
        existing.setDirector(updated.getDirector());
        if (updated.getImdbScore() != null) {
            existing.setImdbScore(updated.getImdbScore());
        }
        return movieRepository.save(existing);
    }

    @Transactional
    public void deleteMovie(Long id) {
        movieRepository.deleteById(id);
    }
}
