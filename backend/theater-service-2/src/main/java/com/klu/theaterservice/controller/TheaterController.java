package com.klu.theaterservice.controller;

import com.klu.theaterservice.dto.TheaterRequest;
import com.klu.theaterservice.dto.TheaterResponse;
import com.klu.theaterservice.service.TheaterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/theaters")
@Tag(name = "Theater Operations", description = "Endpoints for viewing and managing movie theaters")
public class TheaterController {

    private final TheaterService theaterService;

    @org.springframework.beans.factory.annotation.Value("${server.port:8003}")
    private String serverPort;

    @org.springframework.beans.factory.annotation.Value("${spring.application.name:THEATER-SERVICE}")
    private String serviceName;

    public TheaterController(TheaterService theaterService) {
        this.theaterService = theaterService;
    }

    @GetMapping("/instance")
    @Operation(summary = "Get instance details for load balancing verification")
    public ResponseEntity<java.util.Map<String, String>> getInstanceDetails() {
        java.util.Map<String, String> response = new java.util.LinkedHashMap<>();
        response.put("service", serviceName);
        response.put("port", serverPort);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Get all theaters (Public / USER / MANAGER / ADMIN)")
    public ResponseEntity<List<TheaterResponse>> getAllTheaters() {
        List<TheaterResponse> theaters = theaterService.getAllTheaters();
        return ResponseEntity.ok(theaters);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get theater by ID (Public / USER / MANAGER / ADMIN)")
    public ResponseEntity<TheaterResponse> getTheaterById(@PathVariable Long id) {
        TheaterResponse theater = theaterService.getTheaterById(id);
        return ResponseEntity.ok(theater);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new theater (ADMIN only)")
    public ResponseEntity<TheaterResponse> addTheater(@Valid @RequestBody TheaterRequest request) {
        TheaterResponse created = theaterService.addTheater(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update theater details (ADMIN only)")
    public ResponseEntity<TheaterResponse> updateTheater(@PathVariable Long id, @Valid @RequestBody TheaterRequest request) {
        TheaterResponse updated = theaterService.updateTheater(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete theater by ID (ADMIN only)")
    public ResponseEntity<Void> deleteTheater(@PathVariable Long id) {
        theaterService.deleteTheater(id);
        return ResponseEntity.noContent().build();
    }
}
