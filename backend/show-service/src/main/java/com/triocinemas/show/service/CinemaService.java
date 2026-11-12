package com.triocinemas.show.service;

import com.triocinemas.show.entity.Cinema;
import com.triocinemas.show.entity.Screen;
import com.triocinemas.show.repository.CinemaRepository;
import com.triocinemas.show.repository.ScreenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CinemaService {

    private final CinemaRepository cinemaRepository;
    private final ScreenRepository screenRepository;

    public CinemaService(CinemaRepository cinemaRepository, ScreenRepository screenRepository) {
        this.cinemaRepository = cinemaRepository;
        this.screenRepository = screenRepository;
    }

    public List<Cinema> getAllCinemas(String city, Long managerId) {
        if (managerId != null) {
            return cinemaRepository.findByManagerId(managerId);
        }
        if (city != null && !city.isBlank()) {
            return cinemaRepository.findByCityIgnoreCase(city.trim());
        }
        return cinemaRepository.findAll();
    }

    public Cinema getCinemaById(Long id) {
        return cinemaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cinema not found with id: " + id));
    }

    public List<Screen> getScreensForCinema(Long cinemaId) {
        return screenRepository.findByCinemaId(cinemaId);
    }

    @Transactional
    public Cinema createCinema(Cinema cinema) {
        return cinemaRepository.save(cinema);
    }

    @Transactional
    public Cinema updateCinema(Long id, Cinema updated) {
        Cinema existing = getCinemaById(id);
        existing.setName(updated.getName());
        existing.setCity(updated.getCity());
        existing.setAddress(updated.getAddress());
        existing.setFacilities(updated.getFacilities());
        if (updated.getManagerId() != null) {
            existing.setManagerId(updated.getManagerId());
        }
        return cinemaRepository.save(existing);
    }

    @Transactional
    public void deleteCinema(Long id) {
        cinemaRepository.deleteById(id);
    }
}
