package com.klu.apigateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.cors.reactive.CorsWebFilter;
import reactor.core.publisher.Mono;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class CorsGatewayTest {

    @Autowired
    private CorsWebFilter corsWebFilter;

    @Test
    public void testPreflightViaFilter() {
        MockServerHttpRequest request = MockServerHttpRequest
                .method(HttpMethod.OPTIONS, "http://localhost:8000/api/movies")
                .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        corsWebFilter.filter(exchange, ex -> Mono.empty()).block();

        System.out.println("Filter Preflight Status: " + exchange.getResponse().getStatusCode());
        System.out.println("Filter Preflight Headers: " + exchange.getResponse().getHeaders());

        assertEquals(HttpStatus.OK, exchange.getResponse().getStatusCode());
        assertEquals("http://localhost:5173", exchange.getResponse().getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
        assertEquals("true", exchange.getResponse().getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS));
        assertEquals("3600", exchange.getResponse().getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_MAX_AGE));
    }

    @Test
    public void testActualRequestViaFilter() {
        MockServerHttpRequest request = MockServerHttpRequest
                .method(HttpMethod.GET, "http://localhost:8000/api/movies")
                .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                .header(HttpHeaders.AUTHORIZATION, "Bearer test-jwt")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        corsWebFilter.filter(exchange, ex -> {
            // downstream handler sets 200
            ex.getResponse().setStatusCode(HttpStatus.OK);
            return Mono.empty();
        }).block();

        System.out.println("Filter Actual Request Status: " + exchange.getResponse().getStatusCode());
        System.out.println("Filter Actual Request Headers: " + exchange.getResponse().getHeaders());

        assertEquals(HttpStatus.OK, exchange.getResponse().getStatusCode());
        assertEquals("http://localhost:5173", exchange.getResponse().getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
        assertEquals("true", exchange.getResponse().getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS));
    }
}
