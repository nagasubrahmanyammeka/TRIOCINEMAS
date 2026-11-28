package com.klu.movieservice.service;

import com.klu.movieservice.dto.MovieRequest;
import com.klu.movieservice.dto.MovieResponse;
import com.klu.movieservice.entity.Movie;
import com.klu.movieservice.exception.MovieNotFoundException;
import com.klu.movieservice.repository.MovieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MovieServiceImpl implements MovieService {

    private final MovieRepository movieRepository;

    public MovieServiceImpl(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MovieResponse> getAllMovies() {
        return movieRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MovieResponse getMovieById(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new MovieNotFoundException("Movie not found with id: " + id));
        return mapToResponse(movie);
    }

    @Override
    public MovieResponse addMovie(MovieRequest request) {
        Movie movie = new Movie();
        copyProperties(request, movie);
        Movie saved = movieRepository.save(movie);
        return mapToResponse(saved);
    }

    @Override
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new MovieNotFoundException("Movie not found with id: " + id));

        copyProperties(request, movie);
        Movie updated = movieRepository.save(movie);
        return mapToResponse(updated);
    }

    @Override
    public void deleteMovie(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new MovieNotFoundException("Movie not found with id: " + id));
        movieRepository.delete(movie);
    }

    private void copyProperties(MovieRequest request, Movie movie) {
        movie.setTitle(request.getTitle());
        movie.setDescription(request.getDescription());
        movie.setGenre(request.getGenre());
        movie.setLanguage(request.getLanguage());
        movie.setDuration(request.getDuration());
        movie.setReleaseDate(request.getReleaseDate());
        movie.setRating(request.getRating());
        movie.setPosterUrl(request.getPosterUrl());
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            movie.setStatus(request.getStatus());
        }
    }

    private MovieResponse mapToResponse(Movie movie) {
        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getDescription(),
                movie.getGenre(),
                movie.getLanguage(),
                movie.getDuration(),
                movie.getReleaseDate(),
                movie.getRating(),
                movie.getPosterUrl(),
                movie.getStatus()
        );
    }
}
