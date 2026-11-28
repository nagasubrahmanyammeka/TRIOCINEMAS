package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.ShowRequest;
import com.klu.theaterservice.dto.ShowResponse;

import java.util.List;

public interface ShowService {

    List<ShowResponse> getAllShows();

    ShowResponse getShowById(Long id);

    List<ShowResponse> getShowsByMovieId(Long movieId);

    List<ShowResponse> getShowsByTheaterId(Long theaterId);

    ShowResponse addShow(ShowRequest request);

    ShowResponse updateShow(Long id, ShowRequest request);

    void deleteShow(Long id);

    ShowResponse decrementAvailableSeats(Long id, int count);

    ShowResponse incrementAvailableSeats(Long id, int count);
}
