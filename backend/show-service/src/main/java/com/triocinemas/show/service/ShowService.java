package com.triocinemas.show.service;

import com.triocinemas.show.dto.SeatLayoutDto;
import com.triocinemas.show.dto.ShowResponseDto;
import com.triocinemas.show.entity.*;
import com.triocinemas.show.repository.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShowService {

    private final ShowRepository showRepository;
    private final CinemaRepository cinemaRepository;
    private final ScreenRepository screenRepository;
    private final PhysicalSeatRepository physicalSeatRepository;
    private final ShowSeatInventoryRepository inventoryRepository;

    public ShowService(ShowRepository showRepository,
                       CinemaRepository cinemaRepository,
                       ScreenRepository screenRepository,
                       PhysicalSeatRepository physicalSeatRepository,
                       ShowSeatInventoryRepository inventoryRepository) {
        this.showRepository = showRepository;
        this.cinemaRepository = cinemaRepository;
        this.screenRepository = screenRepository;
        this.physicalSeatRepository = physicalSeatRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public List<ShowResponseDto> getShows(Long movieId, Long cinemaId) {
        List<Show> shows = showRepository.findShowsFiltered(movieId, cinemaId);
        return shows.stream().map(this::toResponseDto).collect(Collectors.toList());
    }

    public ShowResponseDto getShowById(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Show not found with id: " + id));
        return toResponseDto(show);
    }

    @Transactional
    public List<SeatLayoutDto> getShowSeats(Long showId) {
        // First lazily release any expired holds for real-time accuracy
        inventoryRepository.releaseExpiredHolds(LocalDateTime.now());

        List<ShowSeatInventory> inventory = inventoryRepository.findByShowIdOrderBySeatRowAscSeatNumberAsc(showId);
        return inventory.stream().map(inv -> new SeatLayoutDto(
                inv.getId(),
                inv.getShowId(),
                inv.getSeatId(),
                inv.getSeatRow(),
                inv.getSeatNumber(),
                inv.getSeatType(),
                inv.getPrice(),
                inv.getStatus(),
                inv.getHoldExpiresAt()
        )).collect(Collectors.toList());
    }

    @Transactional
    public ShowResponseDto createShow(Show show) {
        // Validate screen exists
        Screen screen = screenRepository.findById(show.getScreenId())
                .orElseThrow(() -> new IllegalArgumentException("Screen not found with id: " + show.getScreenId()));

        // Check for overlapping shows on the same screen
        List<Show> conflicts = showRepository.findOverlappingShows(show.getScreenId(), show.getStartTime(), show.getEndTime());
        if (!conflicts.isEmpty()) {
            throw new IllegalStateException("Scheduling conflict: Another show is scheduled in " + screen.getName() + " between " +
                    conflicts.get(0).getStartTime() + " and " + conflicts.get(0).getEndTime());
        }

        Show saved = showRepository.save(show);

        // Populate show_seat_inventory from screen's physical seats
        List<PhysicalSeat> physicalSeats = physicalSeatRepository.findByScreenIdOrderBySeatRowAscSeatNumberAsc(show.getScreenId());
        List<ShowSeatInventory> inventoryList = new ArrayList<>();
        for (PhysicalSeat seat : physicalSeats) {
            ShowSeatInventory inv = new ShowSeatInventory();
            inv.setShowId(saved.getId());
            inv.setSeatId(seat.getId());
            inv.setSeatRow(seat.getSeatRow());
            inv.setSeatNumber(seat.getSeatNumber());
            inv.setSeatType(seat.getSeatType());
            inv.setPrice(seat.getBasePrice());
            inv.setStatus("AVAILABLE");
            inv.setVersion(0L);
            inventoryList.add(inv);
        }
        inventoryRepository.saveAll(inventoryList);

        return toResponseDto(saved);
    }

    @Transactional
    public ShowResponseDto updateShow(Long id, Show updated) {
        Show existing = showRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Show not found with id: " + id));

        // Validate conflicts excluding current show
        List<Show> conflicts = showRepository.findOverlappingShows(updated.getScreenId(), updated.getStartTime(), updated.getEndTime());
        boolean hasConflict = conflicts.stream().anyMatch(s -> !s.getId().equals(id));
        if (hasConflict) {
            throw new IllegalStateException("Scheduling conflict on screen " + updated.getScreenId());
        }

        existing.setMovieId(updated.getMovieId());
        existing.setCinemaId(updated.getCinemaId());
        existing.setScreenId(updated.getScreenId());
        existing.setStartTime(updated.getStartTime());
        existing.setEndTime(updated.getEndTime());
        existing.setStatus(updated.getStatus());

        return toResponseDto(showRepository.save(existing));
    }

    @Transactional
    public void deleteShow(Long id) {
        showRepository.deleteById(id);
    }

    @Scheduled(fixedRate = 10000) // run every 10 seconds
    @Transactional
    public void cleanupExpiredHolds() {
        inventoryRepository.releaseExpiredHolds(LocalDateTime.now());
    }

    private ShowResponseDto toResponseDto(Show show) {
        ShowResponseDto dto = new ShowResponseDto();
        dto.setId(show.getId());
        dto.setMovieId(show.getMovieId());
        dto.setCinemaId(show.getCinemaId());
        dto.setScreenId(show.getScreenId());
        dto.setStartTime(show.getStartTime());
        dto.setEndTime(show.getEndTime());
        dto.setStatus(show.getStatus());

        cinemaRepository.findById(show.getCinemaId()).ifPresent(c -> {
            dto.setCinemaName(c.getName());
            dto.setCinemaCity(c.getCity());
        });

        screenRepository.findById(show.getScreenId()).ifPresent(s -> {
            dto.setScreenName(s.getName());
            dto.setScreenType(s.getScreenType());
            dto.setTotalSeats(s.getTotalSeats());
        });

        List<ShowSeatInventory> inventory = inventoryRepository.findByShowIdOrderBySeatRowAscSeatNumberAsc(show.getId());
        long available = inventory.stream().filter(i -> "AVAILABLE".equals(i.getStatus())).count();
        dto.setAvailableSeats((int) available);
        if (dto.getTotalSeats() == null) {
            dto.setTotalSeats(inventory.size());
        }

        return dto;
    }
}
