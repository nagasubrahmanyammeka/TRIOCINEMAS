package com.triocinemas.show.controller;

import com.triocinemas.show.entity.Cinema;
import com.triocinemas.show.service.CinemaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cinemas")
public class CinemaController {

    private final CinemaService cinemaService;

    public CinemaController(CinemaService cinemaService) {
        this.cinemaService = cinemaService;
    }

    @GetMapping
    public ResponseEntity<List<Cinema>> getAllCinemas(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Long managerId
    ) {
        return ResponseEntity.ok(cinemaService.getAllCinemas(city, managerId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCinemaById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(cinemaService.getCinemaById(id));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/screens")
    public ResponseEntity<?> getScreensForCinema(@PathVariable Long id) {
        return ResponseEntity.ok(cinemaService.getScreensForCinema(id));
    }

    @PostMapping
    public ResponseEntity<?> createCinema(
            @RequestBody Cinema cinema,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required"));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(cinemaService.createCinema(cinema));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCinema(
            @PathVariable Long id,
            @RequestBody Cinema cinema,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole) && !"THEATER_MANAGER".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Authorized access required"));
        }
        try {
            return ResponseEntity.ok(cinemaService.updateCinema(id, cinema));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCinema(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole
    ) {
        if (callerRole != null && !"ADMIN".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Admin access required"));
        }
        cinemaService.deleteCinema(id);
        return ResponseEntity.noContent().build();
    }
}
