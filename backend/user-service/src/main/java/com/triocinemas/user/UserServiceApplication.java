package com.triocinemas.user;

import com.triocinemas.user.entity.User;
import com.triocinemas.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableDiscoveryClient
public class UserServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner seedDemoUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("admin@triocinemas.com").isEmpty()) {
                User admin = new User(
                        "admin@triocinemas.com",
                        passwordEncoder.encode("Admin@123"),
                        "Super Administrator",
                        "+91 99000 11000",
                        "ADMIN"
                );
                userRepository.save(admin);
            }

            if (userRepository.findByEmail("manager@triocinemas.com").isEmpty()) {
                User manager = new User(
                        "manager@triocinemas.com",
                        passwordEncoder.encode("Manager@123"),
                        "Rajesh Kumar (AMB Gachibowli)",
                        "+91 98888 22000",
                        "THEATER_MANAGER"
                );
                manager.setAssignedCinemaId(1L);
                userRepository.save(manager);
            }

            if (userRepository.findByEmail("customer@triocinemas.com").isEmpty()) {
                User customer = new User(
                        "customer@triocinemas.com",
                        passwordEncoder.encode("Customer@123"),
                        "Priya Sharma",
                        "+91 97777 33000",
                        "CUSTOMER"
                );
                userRepository.save(customer);
            }
        };
    }
}

