package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.TheaterRequest;
import com.klu.theaterservice.dto.TheaterResponse;
import com.klu.theaterservice.entity.Theater;
import com.klu.theaterservice.exception.TheaterNotFoundException;
import com.klu.theaterservice.repository.TheaterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TheaterServiceImpl implements TheaterService {

    private final TheaterRepository theaterRepository;

    public TheaterServiceImpl(TheaterRepository theaterRepository) {
        this.theaterRepository = theaterRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheaterResponse> getAllTheaters() {
        return theaterRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TheaterResponse getTheaterById(Long id) {
        Theater theater = theaterRepository.findById(id)
                .orElseThrow(() -> new TheaterNotFoundException("Theater not found with id: " + id));
        return mapToResponse(theater);
    }

    @Override
    public TheaterResponse addTheater(TheaterRequest request) {
        Theater theater = new Theater();
        theater.setName(request.getName());
        theater.setAddress(request.getAddress());
        theater.setCity(request.getCity());
        theater.setNumberOfScreens(request.getNumberOfScreens() != null ? request.getNumberOfScreens() : 1);
        theater.setStatus(request.getStatus() != null ? request.getStatus() : "ACTIVE");

        Theater saved = theaterRepository.save(theater);
        return mapToResponse(saved);
    }

    @Override
    public TheaterResponse updateTheater(Long id, TheaterRequest request) {
        Theater theater = theaterRepository.findById(id)
                .orElseThrow(() -> new TheaterNotFoundException("Theater not found with id: " + id));

        theater.setName(request.getName());
        theater.setAddress(request.getAddress());
        theater.setCity(request.getCity());
        if (request.getNumberOfScreens() != null) {
            theater.setNumberOfScreens(request.getNumberOfScreens());
        }
        if (request.getStatus() != null) {
            theater.setStatus(request.getStatus());
        }

        Theater updated = theaterRepository.save(theater);
        return mapToResponse(updated);
    }

    @Override
    public void deleteTheater(Long id) {
        Theater theater = theaterRepository.findById(id)
                .orElseThrow(() -> new TheaterNotFoundException("Theater not found with id: " + id));
        theaterRepository.delete(theater);
    }

    private TheaterResponse mapToResponse(Theater theater) {
        return new TheaterResponse(
                theater.getId(),
                theater.getName(),
                theater.getAddress(),
                theater.getCity(),
                theater.getNumberOfScreens(),
                theater.getStatus()
        );
    }
}
