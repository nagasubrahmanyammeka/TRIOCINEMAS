package com.triocinemas.show.controller;

import com.triocinemas.show.dto.SeatLayoutDto;
import com.triocinemas.show.dto.ShowResponseDto;
import com.triocinemas.show.entity.Show;
import com.triocinemas.show.service.ShowService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shows")
public class ShowController {

    private final ShowService showService;

    public ShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping
    public ResponseEntity<List<ShowResponseDto>> getShows(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) Long cinemaId
    ) {
        return ResponseEntity.ok(showService.getShows(movieId, cinemaId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getShowById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(showService.getShowById(id));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/seats")
    public ResponseEntity<List<SeatLayoutDto>> getShowSeats(@PathVariable Long id) {
        return ResponseEntity.ok(showService.getShowSeats(id));
    }

    @PostMapping
    public ResponseEntity<?> createShow(
            @RequestBody Show show,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole) && !"THEATER_MANAGER".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Authorized access required"));
        }
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(showService.createShow(show));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateShow(
            @PathVariable Long id,
            @RequestBody Show show,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole) && !"THEATER_MANAGER".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Authorized access required"));
        }
        try {
            return ResponseEntity.ok(showService.updateShow(id, show));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShow(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole) && !"THEATER_MANAGER".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Authorized access required"));
        }
        showService.deleteShow(id);
        return ResponseEntity.noContent().build();
    }
}
