package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.ShowRequest;
import com.klu.theaterservice.dto.ShowResponse;
import com.klu.theaterservice.entity.Show;
import com.klu.theaterservice.exception.InsufficientSeatsException;
import com.klu.theaterservice.exception.ShowNotFoundException;
import com.klu.theaterservice.repository.ShowRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ShowServiceImpl implements ShowService {

    private final ShowRepository showRepository;

    public ShowServiceImpl(ShowRepository showRepository) {
        this.showRepository = showRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowResponse> getAllShows() {
        return showRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ShowResponse getShowById(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException("Show not found with id: " + id));
        return mapToResponse(show);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowResponse> getShowsByMovieId(Long movieId) {
        return showRepository.findByMovieId(movieId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowResponse> getShowsByTheaterId(Long theaterId) {
        return showRepository.findByTheaterId(theaterId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ShowResponse addShow(ShowRequest request) {
        Show show = new Show();
        show.setMovieId(request.getMovieId());
        show.setTheaterId(request.getTheaterId());
        show.setScreenNumber(request.getScreenNumber() != null ? request.getScreenNumber() : 1);
        show.setShowDate(request.getShowDate());
        show.setShowTime(request.getShowTime());
        show.setTicketPrice(request.getTicketPrice());
        show.setAvailableSeats(request.getAvailableSeats());

        Show saved = showRepository.save(show);
        return mapToResponse(saved);
    }

    @Override
    public ShowResponse updateShow(Long id, ShowRequest request) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException("Show not found with id: " + id));

        show.setMovieId(request.getMovieId());
        show.setTheaterId(request.getTheaterId());
        if (request.getScreenNumber() != null) {
            show.setScreenNumber(request.getScreenNumber());
        }
        if (request.getShowDate() != null) {
            show.setShowDate(request.getShowDate());
        }
        show.setShowTime(request.getShowTime());
        show.setTicketPrice(request.getTicketPrice());
        show.setAvailableSeats(request.getAvailableSeats());

        Show updated = showRepository.save(show);
        return mapToResponse(updated);
    }

    @Override
    public void deleteShow(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException("Show not found with id: " + id));
        showRepository.delete(show);
    }

    @Override
    public ShowResponse decrementAvailableSeats(Long id, int count) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException("Show not found with id: " + id));

        if (show.getAvailableSeats() < count) {
            throw new InsufficientSeatsException("Not enough seats available. Requested: " + count + ", Available: " + show.getAvailableSeats());
        }

        show.setAvailableSeats(show.getAvailableSeats() - count);
        Show updated = showRepository.save(show);
        return mapToResponse(updated);
    }

    @Override
    public ShowResponse incrementAvailableSeats(Long id, int count) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException("Show not found with id: " + id));

        show.setAvailableSeats(show.getAvailableSeats() + count);
        Show updated = showRepository.save(show);
        return mapToResponse(updated);
    }

    private ShowResponse mapToResponse(Show show) {
        return new ShowResponse(
                show.getId(),
                show.getMovieId(),
                show.getTheaterId(),
                show.getScreenNumber(),
                show.getShowDate(),
                show.getShowTime(),
                show.getTicketPrice(),
                show.getAvailableSeats()
        );
    }
}
