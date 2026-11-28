package com.klu.userservice.service;

import com.klu.userservice.dto.*;
import com.klu.userservice.entity.Role;
import com.klu.userservice.entity.User;
import com.klu.userservice.exception.InvalidCredentialsException;
import com.klu.userservice.exception.ResourceNotFoundException;
import com.klu.userservice.exception.UserAlreadyExistsException;
import com.klu.userservice.repository.UserRepository;
import com.klu.userservice.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserServiceImpl userService;

    private User sampleUser;
    private RegisterRequest registerRequest;
    private LoginRequest loginRequest;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(1L);
        sampleUser.setName("John Doe");
        sampleUser.setEmail("john@example.com");
        sampleUser.setPassword("encodedPassword123");
        sampleUser.setRole(Role.USER);
        sampleUser.setPhone("9876543210");
        sampleUser.setEnabled(true);
        sampleUser.setCreatedAt(LocalDateTime.now());

        registerRequest = new RegisterRequest();
        registerRequest.setName("John Doe");
        registerRequest.setEmail("john@example.com");
        registerRequest.setPassword("plainPassword123");
        registerRequest.setPhone("9876543210");

        loginRequest = new LoginRequest();
        loginRequest.setEmail("john@example.com");
        loginRequest.setPassword("plainPassword123");
    }

    @Test
    @DisplayName("register: Success registers a new user with encoded password and USER role")
    void register_Success() {
        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(passwordEncoder.encode("plainPassword123")).thenReturn("encodedPassword123");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            u.setCreatedAt(LocalDateTime.now());
            return u;
        });

        UserResponse response = userService.register(registerRequest);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("John Doe", response.getName());
        assertEquals("john@example.com", response.getEmail());
        assertEquals("ROLE_USER", response.getRole());
        assertTrue(response.isEnabled());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("register: Throws UserAlreadyExistsException when email is taken")
    void register_EmailAlreadyExists() {
        when(userRepository.existsByEmail("john@example.com")).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> userService.register(registerRequest));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("login: Success returns JWT token and user info")
    void login_Success() {
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("plainPassword123", "encodedPassword123")).thenReturn(true);
        when(jwtService.generateToken(1L, "john@example.com", "ROLE_USER")).thenReturn("mock-jwt-token");

        LoginResponse response = userService.login(loginRequest);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals(1L, response.getId());
        assertEquals("john@example.com", response.getEmail());
        assertEquals("ROLE_USER", response.getRole());
    }

    @Test
    @DisplayName("login: Throws InvalidCredentialsException when email not found")
    void login_EmailNotFound() {
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class, () -> userService.login(loginRequest));
    }

    @Test
    @DisplayName("login: Throws InvalidCredentialsException when user is disabled")
    void login_AccountDisabled() {
        sampleUser.setEnabled(false);
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(sampleUser));

        assertThrows(InvalidCredentialsException.class, () -> userService.login(loginRequest));
    }

    @Test
    @DisplayName("login: Throws InvalidCredentialsException when password does not match")
    void login_PasswordMismatch() {
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("plainPassword123", "encodedPassword123")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> userService.login(loginRequest));
    }

    @Test
    @DisplayName("getAllUsers: Returns list of mapped UserResponse")
    void getAllUsers_Success() {
        User user2 = new User();
        user2.setId(2L);
        user2.setName("Jane Smith");
        user2.setEmail("jane@example.com");
        user2.setRole(Role.ADMIN);
        user2.setEnabled(true);

        when(userRepository.findAll()).thenReturn(Arrays.asList(sampleUser, user2));

        List<UserResponse> list = userService.getAllUsers();

        assertEquals(2, list.size());
        assertEquals("John Doe", list.get(0).getName());
        assertEquals("ROLE_USER", list.get(0).getRole());
        assertEquals("Jane Smith", list.get(1).getName());
        assertEquals("ROLE_ADMIN", list.get(1).getRole());
    }

    @Test
    @DisplayName("getUserById: Returns UserResponse when found")
    void getUserById_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));

        UserResponse response = userService.getUserById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("john@example.com", response.getEmail());
    }

    @Test
    @DisplayName("getUserById: Throws ResourceNotFoundException when not found")
    void getUserById_NotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.getUserById(999L));
    }

    @Test
    @DisplayName("createManager: Success provisions manager with MANAGER role and theater ID")
    void createManager_Success() {
        ManagerRequest request = new ManagerRequest();
        request.setName("Manager Bob");
        request.setEmail("bob@theaters.com");
        request.setPassword("mgrSecret123");
        request.setPhone("1234567890");
        request.setTheaterId(10L);

        when(userRepository.existsByEmail("bob@theaters.com")).thenReturn(false);
        when(passwordEncoder.encode("mgrSecret123")).thenReturn("encodedMgr123");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User m = invocation.getArgument(0);
            m.setId(5L);
            return m;
        });

        UserResponse response = userService.createManager(request);

        assertNotNull(response);
        assertEquals(5L, response.getId());
        assertEquals("ROLE_MANAGER", response.getRole());
        assertEquals(10L, response.getTheaterId());
    }

    @Test
    @DisplayName("createManager: Throws UserAlreadyExistsException when manager email exists")
    void createManager_EmailExists() {
        ManagerRequest request = new ManagerRequest();
        request.setEmail("bob@theaters.com");

        when(userRepository.existsByEmail("bob@theaters.com")).thenReturn(true);

        assertThrows(UserAlreadyExistsException.class, () -> userService.createManager(request));
    }

    @Test
    @DisplayName("getAllManagers: Returns list of theater managers")
    void getAllManagers_Success() {
        User mgr = new User();
        mgr.setId(3L);
        mgr.setName("Manager Alice");
        mgr.setEmail("alice@theater.com");
        mgr.setRole(Role.MANAGER);
        mgr.setTheaterId(20L);
        mgr.setEnabled(true);

        when(userRepository.findManagers()).thenReturn(List.of(mgr));

        List<UserResponse> list = userService.getAllManagers();

        assertEquals(1, list.size());
        assertEquals("Manager Alice", list.get(0).getName());
        assertEquals(20L, list.get(0).getTheaterId());
    }

    @Test
    @DisplayName("updateUser: Updates fields and saves user")
    void updateUser_Success() {
        UpdateUserRequest updateReq = new UpdateUserRequest();
        updateReq.setName("John Updated");
        updateReq.setPhone("1112223333");
        updateReq.setPassword("newPassword999");
        updateReq.setEnabled(false);
        updateReq.setTheaterId(50L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.encode("newPassword999")).thenReturn("encodedNewPwd");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserResponse response = userService.updateUser(1L, updateReq);

        assertNotNull(response);
        assertEquals("John Updated", response.getName());
        assertEquals("1112223333", response.getPhone());
        assertFalse(response.isEnabled());
        assertEquals(50L, response.getTheaterId());
    }

    @Test
    @DisplayName("updateUser: Throws ResourceNotFoundException when user does not exist")
    void updateUser_NotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.updateUser(999L, new UpdateUserRequest()));
    }

    @Test
    @DisplayName("deleteUser: Success removes user from repository")
    void deleteUser_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        doNothing().when(userRepository).delete(sampleUser);

        userService.deleteUser(1L);

        verify(userRepository, times(1)).delete(sampleUser);
    }

    @Test
    @DisplayName("deleteUser: Throws ResourceNotFoundException when user does not exist")
    void deleteUser_NotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.deleteUser(999L));
        verify(userRepository, never()).delete(any(User.class));
    }
}
