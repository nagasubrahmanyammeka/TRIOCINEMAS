package com.klu.theaterservice.controller;

import com.klu.theaterservice.dto.ShowRequest;
import com.klu.theaterservice.dto.ShowResponse;
import com.klu.theaterservice.service.ShowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shows")
@Tag(name = "Show Operations", description = "Endpoints for scheduling and querying movie shows")
public class ShowController {

    private final ShowService showService;

    public ShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping
    @Operation(summary = "Get all scheduled shows (Public / USER / MANAGER / ADMIN)")
    public ResponseEntity<List<ShowResponse>> getAllShows() {
        List<ShowResponse> shows = showService.getAllShows();
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get show details by ID")
    public ResponseEntity<ShowResponse> getShowById(@PathVariable Long id) {
        ShowResponse show = showService.getShowById(id);
        return ResponseEntity.ok(show);
    }

    @GetMapping("/movie/{movieId}")
    @Operation(summary = "Get shows for a specific movie")
    public ResponseEntity<List<ShowResponse>> getShowsByMovieId(@PathVariable Long movieId) {
        List<ShowResponse> shows = showService.getShowsByMovieId(movieId);
        return ResponseEntity.ok(shows);
    }

    @GetMapping("/theater/{theaterId}")
    @Operation(summary = "Get shows at a specific theater")
    public ResponseEntity<List<ShowResponse>> getShowsByTheaterId(@PathVariable Long theaterId) {
        List<ShowResponse> shows = showService.getShowsByTheaterId(theaterId);
        return ResponseEntity.ok(shows);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Schedule a new show (MANAGER or ADMIN only)")
    public ResponseEntity<ShowResponse> addShow(@Valid @RequestBody ShowRequest request) {
        ShowResponse created = showService.addShow(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Update show details (MANAGER or ADMIN only)")
    public ResponseEntity<ShowResponse> updateShow(@PathVariable Long id, @Valid @RequestBody ShowRequest request) {
        ShowResponse updated = showService.updateShow(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete show by ID (ADMIN only)")
    public ResponseEntity<Void> deleteShow(@PathVariable Long id) {
        showService.deleteShow(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/decrement-seats")
    @Operation(summary = "Internal endpoint to decrement available seats on ticket booking")
    public ResponseEntity<ShowResponse> decrementSeats(@PathVariable Long id, @RequestParam(defaultValue = "1") int count) {
        ShowResponse updated = showService.decrementAvailableSeats(id, count);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/increment-seats")
    @Operation(summary = "Internal endpoint to restore seats on ticket cancellation")
    public ResponseEntity<ShowResponse> incrementSeats(@PathVariable Long id, @RequestParam(defaultValue = "1") int count) {
        ShowResponse updated = showService.incrementAvailableSeats(id, count);
        return ResponseEntity.ok(updated);
    }
}
