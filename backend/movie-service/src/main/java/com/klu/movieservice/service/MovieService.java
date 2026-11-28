package com.klu.movieservice.service;

import com.klu.movieservice.dto.MovieRequest;
import com.klu.movieservice.dto.MovieResponse;

import java.util.List;

public interface MovieService {

    List<MovieResponse> getAllMovies();

    MovieResponse getMovieById(Long id);

    MovieResponse addMovie(MovieRequest request);

    MovieResponse updateMovie(Long id, MovieRequest request);

    void deleteMovie(Long id);
}
