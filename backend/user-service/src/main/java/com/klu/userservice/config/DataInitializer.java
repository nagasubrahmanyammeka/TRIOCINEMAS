package com.klu.userservice.config;

import com.klu.userservice.entity.Role;
import com.klu.userservice.entity.User;
import com.klu.userservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed Trio Admin
            userRepository.findByEmail("admin@triocinemas.com").ifPresentOrElse(
                    admin -> {
                        admin.setName("Super Administrator");
                        admin.setPassword(passwordEncoder.encode("Admin@123"));
                        admin.setRole(Role.ADMIN);
                        admin.setEnabled(true);
                        userRepository.save(admin);
                    },
                    () -> {
                        User admin = new User();
                        admin.setName("Super Administrator");
                        admin.setEmail("admin@triocinemas.com");
                        admin.setPassword(passwordEncoder.encode("Admin@123"));
                        admin.setRole(Role.ADMIN);
                        admin.setEnabled(true);
                        userRepository.save(admin);
                    }
            );

            // Seed Trio Manager
            userRepository.findByEmail("manager@triocinemas.com").ifPresentOrElse(
                    manager -> {
                        manager.setName("Rajesh Kumar (Trio Hyderabad)");
                        manager.setPassword(passwordEncoder.encode("Manager@123"));
                        manager.setRole(Role.MANAGER);
                        manager.setTheaterId(1L);
                        manager.setEnabled(true);
                        userRepository.save(manager);
                    },
                    () -> {
                        User manager = new User();
                        manager.setName("Rajesh Kumar (Trio Hyderabad)");
                        manager.setEmail("manager@triocinemas.com");
                        manager.setPassword(passwordEncoder.encode("Manager@123"));
                        manager.setRole(Role.MANAGER);
                        manager.setTheaterId(1L);
                        manager.setEnabled(true);
                        userRepository.save(manager);
                    }
            );

            // Seed Trio Customer
            userRepository.findByEmail("customer@triocinemas.com").ifPresentOrElse(
                    user -> {
                        user.setName("Priya Sharma");
                        user.setPassword(passwordEncoder.encode("Customer@123"));
                        user.setRole(Role.USER);
                        user.setEnabled(true);
                        userRepository.save(user);
                    },
                    () -> {
                        User user = new User();
                        user.setName("Priya Sharma");
                        user.setEmail("customer@triocinemas.com");
                        user.setPassword(passwordEncoder.encode("Customer@123"));
                        user.setRole(Role.USER);
                        user.setEnabled(true);
                        userRepository.save(user);
                    }
            );

            // Seed or synchronize CinePass Admin
            userRepository.findByEmail("admin@cinepass.com").ifPresentOrElse(
                    admin -> {
                        admin.setPassword(passwordEncoder.encode("Admin@123"));
                        admin.setRole(Role.ADMIN);
                        admin.setEnabled(true);
                        userRepository.save(admin);
                    },
                    () -> {
                        User admin = new User();
                        admin.setName("System Administrator");
                        admin.setEmail("admin@cinepass.com");
                        admin.setPassword(passwordEncoder.encode("Admin@123"));
                        admin.setRole(Role.ADMIN);
                        admin.setEnabled(true);
                        userRepository.save(admin);
                    }
            );

            // Seed or synchronize CinePass Manager
            userRepository.findByEmail("manager@cinepass.com").ifPresentOrElse(
                    manager -> {
                        manager.setPassword(passwordEncoder.encode("Manager@123"));
                        manager.setRole(Role.MANAGER);
                        manager.setEnabled(true);
                        userRepository.save(manager);
                    },
                    () -> {
                        User manager = new User();
                        manager.setName("CinePass Manager");
                        manager.setEmail("manager@cinepass.com");
                        manager.setPassword(passwordEncoder.encode("Manager@123"));
                        manager.setRole(Role.MANAGER);
                        manager.setEnabled(true);
                        userRepository.save(manager);
                    }
            );

            // Seed or synchronize CinePass User
            userRepository.findByEmail("user@cinepass.com").ifPresentOrElse(
                    user -> {
                        user.setPassword(passwordEncoder.encode("User@123"));
                        user.setRole(Role.USER);
                        user.setEnabled(true);
                        userRepository.save(user);
                    },
                    () -> {
                        User user = new User();
                        user.setName("Standard Customer");
                        user.setEmail("user@cinepass.com");
                        user.setPassword(passwordEncoder.encode("User@123"));
                        user.setRole(Role.USER);
                        user.setEnabled(true);
                        userRepository.save(user);
                    }
            );
        };
    }
}
