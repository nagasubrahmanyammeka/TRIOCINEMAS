package com.klu.theaterservice.service;

import com.klu.theaterservice.dto.TheaterRequest;
import com.klu.theaterservice.dto.TheaterResponse;
import com.klu.theaterservice.entity.Theater;
import com.klu.theaterservice.exception.TheaterNotFoundException;
import com.klu.theaterservice.repository.TheaterRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TheaterServiceImplTest {

    @Mock
    private TheaterRepository theaterRepository;

    @InjectMocks
    private TheaterServiceImpl theaterService;

    private Theater sampleTheater;
    private TheaterRequest theaterRequest;

    @BeforeEach
    void setUp() {
        sampleTheater = new Theater();
        sampleTheater.setId(1L);
        sampleTheater.setName("PVR Cinemas");
        sampleTheater.setAddress("Downtown Mall");
        sampleTheater.setCity("Metropolis");
        sampleTheater.setNumberOfScreens(5);
        sampleTheater.setStatus("ACTIVE");

        theaterRequest = new TheaterRequest();
        theaterRequest.setName("PVR Cinemas");
        theaterRequest.setAddress("Downtown Mall");
        theaterRequest.setCity("Metropolis");
        theaterRequest.setNumberOfScreens(5);
        theaterRequest.setStatus("ACTIVE");
    }

    @Test
    @DisplayName("getAllTheaters: Returns all theaters mapped to TheaterResponse list")
    void getAllTheaters_Success() {
        Theater t2 = new Theater();
        t2.setId(2L);
        t2.setName("INOX Mega");
        t2.setCity("Metropolis");

        when(theaterRepository.findAll()).thenReturn(Arrays.asList(sampleTheater, t2));

        List<TheaterResponse> result = theaterService.getAllTheaters();

        assertEquals(2, result.size());
        assertEquals("PVR Cinemas", result.get(0).getName());
        assertEquals("INOX Mega", result.get(1).getName());
        verify(theaterRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("getTheaterById: Returns TheaterResponse when found")
    void getTheaterById_Success() {
        when(theaterRepository.findById(1L)).thenReturn(Optional.of(sampleTheater));

        TheaterResponse response = theaterService.getTheaterById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("PVR Cinemas", response.getName());
    }

    @Test
    @DisplayName("getTheaterById: Throws TheaterNotFoundException when not found")
    void getTheaterById_NotFound() {
        when(theaterRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(TheaterNotFoundException.class, () -> theaterService.getTheaterById(99L));
    }

    @Test
    @DisplayName("addTheater: Saves theater and returns TheaterResponse")
    void addTheater_Success() {
        when(theaterRepository.save(any(Theater.class))).thenAnswer(invocation -> {
            Theater t = invocation.getArgument(0);
            t.setId(10L);
            return t;
        });

        TheaterResponse response = theaterService.addTheater(theaterRequest);

        assertNotNull(response);
        assertEquals(10L, response.getId());
        assertEquals("PVR Cinemas", response.getName());
        verify(theaterRepository, times(1)).save(any(Theater.class));
    }

    @Test
    @DisplayName("updateTheater: Updates existing theater details")
    void updateTheater_Success() {
        TheaterRequest updateReq = new TheaterRequest();
        updateReq.setName("PVR IMAX");
        updateReq.setAddress("Central Mall");
        updateReq.setCity("Metropolis");
        updateReq.setNumberOfScreens(7);
        updateReq.setStatus("ACTIVE");

        when(theaterRepository.findById(1L)).thenReturn(Optional.of(sampleTheater));
        when(theaterRepository.save(any(Theater.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TheaterResponse response = theaterService.updateTheater(1L, updateReq);

        assertNotNull(response);
        assertEquals("PVR IMAX", response.getName());
        assertEquals(7, response.getNumberOfScreens());
        verify(theaterRepository, times(1)).save(sampleTheater);
    }

    @Test
    @DisplayName("updateTheater: Throws TheaterNotFoundException when not found")
    void updateTheater_NotFound() {
        when(theaterRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(TheaterNotFoundException.class, () -> theaterService.updateTheater(99L, theaterRequest));
    }

    @Test
    @DisplayName("deleteTheater: Deletes theater successfully")
    void deleteTheater_Success() {
        when(theaterRepository.findById(1L)).thenReturn(Optional.of(sampleTheater));
        doNothing().when(theaterRepository).delete(sampleTheater);

        theaterService.deleteTheater(1L);

        verify(theaterRepository, times(1)).delete(sampleTheater);
    }

    @Test
    @DisplayName("deleteTheater: Throws TheaterNotFoundException when not found")
    void deleteTheater_NotFound() {
        when(theaterRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(TheaterNotFoundException.class, () -> theaterService.deleteTheater(99L));
    }
}
