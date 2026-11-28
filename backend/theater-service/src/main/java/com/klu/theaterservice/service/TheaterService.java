package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.TheaterRequest;
import com.klu.theaterservice.dto.TheaterResponse;

import java.util.List;

public interface TheaterService {

    List<TheaterResponse> getAllTheaters();

    TheaterResponse getTheaterById(Long id);

    TheaterResponse addTheater(TheaterRequest request);

    TheaterResponse updateTheater(Long id, TheaterRequest request);

    void deleteTheater(Long id);
}
