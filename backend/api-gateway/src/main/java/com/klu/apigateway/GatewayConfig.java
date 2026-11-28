package com.klu.apigateway;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsUtils;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.DefaultCorsProcessor;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Configuration
public class GatewayConfig {

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        
        // Dynamic origin reflection supporting any local or remote frontend origin with credentials
        corsConfig.setAllowedOriginPatterns(Collections.singletonList("*"));
        
        // Allowed HTTP methods
        corsConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"));
        
        // Allowed request headers (Authorization, Content-Type, etc.)
        corsConfig.setAllowedHeaders(Collections.singletonList("*"));
        
        // Exposed headers that the browser frontend is permitted to read
        corsConfig.setExposedHeaders(Arrays.asList(
                "Authorization",
                "Content-Type",
                "Access-Control-Allow-Origin",
                "Access-Control-Allow-Credentials"
        ));
        
        // Allow credentials (cookies, authorization headers)
        corsConfig.setAllowCredentials(true);
        
        // Cache preflight response for 1 hour (3600 seconds)
        corsConfig.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        DefaultCorsProcessor processor = new DefaultCorsProcessor();

        return new CorsWebFilter(source) {
            @Override
            public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
                ServerHttpRequest request = exchange.getRequest();
                if (CorsUtils.isPreFlightRequest(request)) {
                    CorsConfiguration config = source.getCorsConfiguration(exchange);
                    processor.process(config, exchange);
                    exchange.getResponse().setStatusCode(HttpStatus.OK);
                    return Mono.empty();
                }
                exchange.getResponse().beforeCommit(() -> {
                    HttpHeaders headers = exchange.getResponse().getHeaders();
                    List<String> origins = headers.get(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN);
                    if (origins != null && origins.size() > 1) {
                        headers.set(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, origins.get(0));
                    }
                    List<String> credentials = headers.get(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS);
                    if (credentials != null && credentials.size() > 1) {
                        headers.set(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, credentials.get(0));
                    }
                    return Mono.empty();
                });
                return super.filter(exchange, chain);
            }
        };
    }

    @Bean
    public RouteLocator swaggerRoutes(RouteLocatorBuilder builder) {

        return builder.routes()

                // User Service Swagger
                .route("user-api-docs", r -> r
                        .path("/user-api-docs")
                        .filters(f -> f
                                .rewritePath(
                                        "/user-api-docs",
                                        "/v3/api-docs"
                                )
                        )
                        .uri("lb://USER-SERVICE")
                )

                // Movie Service Swagger
                .route("movie-api-docs", r -> r
                        .path("/movie-api-docs")
                        .filters(f -> f
                                .rewritePath(
                                        "/movie-api-docs",
                                        "/v3/api-docs"
                                )
                        )
                        .uri("lb://MOVIE-SERVICE")
                )

                // Theater Service Swagger
                .route("theater-api-docs", r -> r
                        .path("/theater-api-docs")
                        .filters(f -> f
                                .rewritePath(
                                        "/theater-api-docs",
                                        "/v3/api-docs"
                                )
                        )
                        .uri("lb://THEATER-SERVICE")
                )

                // Booking Service Swagger
                .route("booking-api-docs", r -> r
                        .path("/booking-api-docs")
                        .filters(f -> f
                                .rewritePath(
                                        "/booking-api-docs",
                                        "/v3/api-docs"
                                )
                        )
                        .uri("lb://BOOKING-SERVICE")
                )

                .build();
    }
}
