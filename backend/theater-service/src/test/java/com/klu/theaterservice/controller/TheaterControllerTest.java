package com.klu.theaterservice.controller;

import com.klu.theaterservice.dto.TheaterRequest;
import com.klu.theaterservice.dto.TheaterResponse;
import com.klu.theaterservice.service.TheaterService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TheaterControllerTest {

    @Mock
    private TheaterService theaterService;

    @InjectMocks
    private TheaterController theaterController;

    private TheaterResponse sampleResponse;
    private TheaterRequest theaterRequest;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(theaterController, "serverPort", "8003");
        ReflectionTestUtils.setField(theaterController, "serviceName", "THEATER-SERVICE");

        sampleResponse = new TheaterResponse(
                1L, "Cinepolis", "City Center", "Metropolis", 6, "ACTIVE"
        );

        theaterRequest = new TheaterRequest();
        theaterRequest.setName("Cinepolis");
        theaterRequest.setAddress("City Center");
        theaterRequest.setCity("Metropolis");
        theaterRequest.setNumberOfScreens(6);
    }

    @Test
    @DisplayName("getInstanceDetails: Returns service and port")
    void getInstanceDetails_Success() {
        ResponseEntity<Map<String, String>> response = theaterController.getInstanceDetails();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("THEATER-SERVICE", response.getBody().get("service"));
        assertEquals("8003", response.getBody().get("port"));
    }

    @Test
    @DisplayName("getAllTheaters: Returns list of theaters")
    void getAllTheaters_Success() {
        when(theaterService.getAllTheaters()).thenReturn(List.of(sampleResponse));

        ResponseEntity<List<TheaterResponse>> response = theaterController.getAllTheaters();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        assertEquals("Cinepolis", response.getBody().get(0).getName());
        verify(theaterService, times(1)).getAllTheaters();
    }

    @Test
    @DisplayName("getTheaterById: Returns theater details by ID")
    void getTheaterById_Success() {
        when(theaterService.getTheaterById(1L)).thenReturn(sampleResponse);

        ResponseEntity<TheaterResponse> response = theaterController.getTheaterById(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1L, response.getBody().getId());
        verify(theaterService, times(1)).getTheaterById(1L);
    }

    @Test
    @DisplayName("addTheater: Returns 201 CREATED with created theater")
    void addTheater_Success() {
        when(theaterService.addTheater(theaterRequest)).thenReturn(sampleResponse);

        ResponseEntity<TheaterResponse> response = theaterController.addTheater(theaterRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals("Cinepolis", response.getBody().getName());
        verify(theaterService, times(1)).addTheater(theaterRequest);
    }

    @Test
    @DisplayName("updateTheater: Returns 200 OK with updated theater")
    void updateTheater_Success() {
        when(theaterService.updateTheater(1L, theaterRequest)).thenReturn(sampleResponse);

        ResponseEntity<TheaterResponse> response = theaterController.updateTheater(1L, theaterRequest);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Cinepolis", response.getBody().getName());
        verify(theaterService, times(1)).updateTheater(1L, theaterRequest);
    }

    @Test
    @DisplayName("deleteTheater: Returns 204 NO_CONTENT on deletion")
    void deleteTheater_Success() {
        doNothing().when(theaterService).deleteTheater(1L);

        ResponseEntity<Void> response = theaterController.deleteTheater(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        verify(theaterService, times(1)).deleteTheater(1L);
    }
}
