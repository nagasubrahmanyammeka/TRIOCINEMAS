package com.triocinemas.user;

import com.triocinemas.user.dto.AuthRequest;
import com.triocinemas.user.dto.AuthResponse;
import com.triocinemas.user.dto.RegisterRequest;
import com.triocinemas.user.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class UserServiceTests {

    @Autowired
    private UserService userService;

    @Test
    void testRegisterAndLoginWorkflow() {
        String uniqueEmail = "user_" + UUID.randomUUID() + "@test.com";
        RegisterRequest registerReq = new RegisterRequest();
        registerReq.setEmail(uniqueEmail);
        registerReq.setPassword("Secret@123");
        registerReq.setFullName("Test User");
        registerReq.setPhone("+1234567890");

        AuthResponse regResponse = userService.register(registerReq);
        assertNotNull(regResponse);
        assertNotNull(regResponse.getToken());
        assertEquals(uniqueEmail, regResponse.getEmail());
        assertEquals("CUSTOMER", regResponse.getRole());

        // Login with correct credentials
        AuthRequest loginReq = new AuthRequest(uniqueEmail, "Secret@123");
        AuthResponse loginResponse = userService.login(loginReq);
        assertNotNull(loginResponse);
        assertNotNull(loginResponse.getToken());
        assertEquals(uniqueEmail, loginResponse.getEmail());

        // Login with wrong password should fail
        AuthRequest badReq = new AuthRequest(uniqueEmail, "WrongPassword");
        assertThrows(IllegalArgumentException.class, () -> userService.login(badReq));
    }

    @Test
    void testDuplicateRegistrationFails() {
        String email = "dup_" + UUID.randomUUID() + "@test.com";
        RegisterRequest req = new RegisterRequest();
        req.setEmail(email);
        req.setPassword("Password@123");
        req.setFullName("Original");
        userService.register(req);

        assertThrows(IllegalArgumentException.class, () -> userService.register(req));
    }
}
