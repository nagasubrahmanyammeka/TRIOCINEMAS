package com.klu.userservice.controller;

import com.klu.userservice.dto.ManagerRequest;
import com.klu.userservice.dto.UserResponse;
import com.klu.userservice.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private AdminController adminController;

    private UserResponse managerResponse;

    @BeforeEach
    void setUp() {
        managerResponse = new UserResponse(
                5L, "Manager Bob", "bob@theaters.com", "ROLE_MANAGER", "1234567890", 10L, true, LocalDateTime.now()
        );
    }

    @Test
    @DisplayName("getAllUsers: Returns 200 OK with list of all users")
    void getAllUsers_Success() {
        when(userService.getAllUsers()).thenReturn(List.of(managerResponse));

        ResponseEntity<List<UserResponse>> response = adminController.getAllUsers();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(userService, times(1)).getAllUsers();
    }

    @Test
    @DisplayName("getAllManagers: Returns 200 OK with list of managers")
    void getAllManagers_Success() {
        when(userService.getAllManagers()).thenReturn(List.of(managerResponse));

        ResponseEntity<List<UserResponse>> response = adminController.getAllManagers();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(userService, times(1)).getAllManagers();
    }

    @Test
    @DisplayName("createManager: Returns 201 CREATED with created manager details")
    void createManager_Success() {
        ManagerRequest req = new ManagerRequest();
        req.setName("Manager Bob");
        req.setEmail("bob@theaters.com");
        req.setPassword("secret123");
        req.setTheaterId(10L);

        when(userService.createManager(req)).thenReturn(managerResponse);

        ResponseEntity<UserResponse> response = adminController.createManager(req);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(10L, response.getBody().getTheaterId());
        verify(userService, times(1)).createManager(req);
    }
}
