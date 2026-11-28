package com.klu.bookingservice.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {

        final String securitySchemeName = "BearerAuth";

        return new OpenAPI()

                // =====================================================
                // API INFORMATION
                // =====================================================
                .info(new Info()
                        .title("Theater and Show Service API")
                        .version("1.0")
                        .description(
                                "Microservice for managing Theaters, Screens, " +
                                "Movie Shows, and Seat Capacity"
                        )
                        .contact(new Contact()
                                .name("Movie Booking System Admin")
                                .email("admin@cinepass.com"))
                        .license(new License()
                                .name("Apache 2.0")))

                // =====================================================
                // API GATEWAY
                // Swagger will send requests through Gateway :8000
                // =====================================================
                .servers(List.of(
                        new Server()
                                .url("http://10.124.22.143:8000")
                                .description("CinePass API Gateway")
                ))

                // =====================================================
                // JWT SECURITY
                // =====================================================
                .addSecurityItem(
                        new SecurityRequirement()
                                .addList(securitySchemeName)
                )

                .components(
                        new Components()
                                .addSecuritySchemes(
                                        securitySchemeName,
                                        new SecurityScheme()
                                                .name(securitySchemeName)
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")
                                                .description(
                                                        "Enter your JWT token obtained from /api/auth/login"
                                                )
                                )
                );
    }
}