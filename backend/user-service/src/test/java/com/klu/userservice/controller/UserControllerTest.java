package com.klu.userservice.controller;

import com.klu.userservice.dto.RegisterRequest;
import com.klu.userservice.dto.UpdateUserRequest;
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
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private UserResponse sampleResponse;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(userController, "serverPort", "8001");
        ReflectionTestUtils.setField(userController, "serviceName", "USER-SERVICE");

        sampleResponse = new UserResponse(
                1L, "Alice", "alice@example.com", "ROLE_USER", "9876543210", null, true, LocalDateTime.now()
        );
    }

    @Test
    @DisplayName("getInstanceDetails: Returns service name and port")
    void getInstanceDetails_Success() {
        ResponseEntity<Map<String, String>> response = userController.getInstanceDetails();

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("USER-SERVICE", response.getBody().get("service"));
        assertEquals("8001", response.getBody().get("port"));
    }

    @Test
    @DisplayName("register: Returns 201 CREATED with created user details")
    void register_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Alice");
        req.setEmail("alice@example.com");
        req.setPassword("pwd123");

        when(userService.register(req)).thenReturn(sampleResponse);

        ResponseEntity<UserResponse> response = userController.register(req);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("alice@example.com", response.getBody().getEmail());
        verify(userService, times(1)).register(req);
    }

    @Test
    @DisplayName("getUserById: Returns 200 OK with user details")
    void getUserById_Success() {
        when(userService.getUserById(1L)).thenReturn(sampleResponse);

        ResponseEntity<UserResponse> response = userController.getUserById(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1L, response.getBody().getId());
        verify(userService, times(1)).getUserById(1L);
    }

    @Test
    @DisplayName("updateUser: Returns 200 OK with updated user details")
    void updateUser_Success() {
        UpdateUserRequest updateReq = new UpdateUserRequest();
        updateReq.setName("Alice Updated");

        UserResponse updatedResponse = new UserResponse(
                1L, "Alice Updated", "alice@example.com", "ROLE_USER", "9876543210", null, true, LocalDateTime.now()
        );

        when(userService.updateUser(1L, updateReq)).thenReturn(updatedResponse);

        ResponseEntity<UserResponse> response = userController.updateUser(1L, updateReq);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Alice Updated", response.getBody().getName());
        verify(userService, times(1)).updateUser(1L, updateReq);
    }

    @Test
    @DisplayName("deleteUser: Returns 204 NO_CONTENT upon deletion")
    void deleteUser_Success() {
        doNothing().when(userService).deleteUser(1L);

        ResponseEntity<Void> response = userController.deleteUser(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        verify(userService, times(1)).deleteUser(1L);
    }
}
