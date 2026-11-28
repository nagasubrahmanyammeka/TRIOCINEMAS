package com.klu.movieservice.controller;

import com.klu.movieservice.dto.MovieRequest;
import com.klu.movieservice.dto.MovieResponse;
import com.klu.movieservice.service.MovieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
@Tag(name = "Movie Operations", description = "Endpoints for browsing, creating, updating, and removing movies")
public class MovieController {

    private final MovieService movieService;

    @org.springframework.beans.factory.annotation.Value("${server.port:8002}")
    private String serverPort;

    @org.springframework.beans.factory.annotation.Value("${spring.application.name:MOVIE-SERVICE}")
    private String serviceName;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping("/instance")
    @Operation(summary = "Get current running instance info for load-balancer verification")
    public ResponseEntity<java.util.Map<String, String>> getInstanceDetails() {
        java.util.Map<String, String> response = new java.util.LinkedHashMap<>();
        response.put("service", serviceName);
        response.put("port", serverPort);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get all available movies (Public / USER / MANAGER / ADMIN)")
    public ResponseEntity<List<MovieResponse>> getAllMovies() {
        List<MovieResponse> movies = movieService.getAllMovies();
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get movie details by ID (Public / USER / MANAGER / ADMIN)")
    public ResponseEntity<MovieResponse> getMovieById(@PathVariable Long id) {
        MovieResponse movie = movieService.getMovieById(id);
        return ResponseEntity.ok(movie);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Add a new movie (MANAGER or ADMIN only)")
    public ResponseEntity<MovieResponse> addMovie(@Valid @RequestBody MovieRequest request) {
        MovieResponse created = movieService.addMovie(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Update movie details by ID (MANAGER or ADMIN only)")
    public ResponseEntity<MovieResponse> updateMovie(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
        MovieResponse updated = movieService.updateMovie(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete movie by ID (ADMIN only)")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id) {
        movieService.deleteMovie(id);
        return ResponseEntity.noContent().build();
    }
}
