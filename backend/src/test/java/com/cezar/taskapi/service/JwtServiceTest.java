package com.cezar.taskapi.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("JwtService Unit Tests")
class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret",
                "test-secret-key-that-has-at-least-256-bits-for-hs256-signing-2026");
        ReflectionTestUtils.setField(jwtService, "expiration", 86400000L);
    }

    @Test
    @DisplayName("Should generate a well-formed three-part JWT token")
    void shouldGenerateValidToken() {
        String token = jwtService.generateToken("engineer@taskapi.dev");

        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertEquals(3, token.split("\\.").length);
    }

    @Test
    @DisplayName("Should extract subject email from generated token")
    void shouldExtractEmailFromToken() {
        String email = "engineer@taskapi.dev";
        String token = jwtService.generateToken(email);

        assertEquals(email, jwtService.extractEmail(token));
    }

    @Test
    @DisplayName("Should validate a non-expired token matching the user email")
    void shouldValidateCorrectToken() {
        String email = "engineer@taskapi.dev";
        String token = jwtService.generateToken(email);

        assertTrue(jwtService.validateToken(token, email));
    }

    @Test
    @DisplayName("Should reject a token when validated against a different email")
    void shouldRejectTokenWithDifferentEmail() {
        String token = jwtService.generateToken("engineer@taskapi.dev");

        assertFalse(jwtService.validateToken(token, "other@taskapi.dev"));
    }

    @Test
    @DisplayName("Should extract a future expiration timestamp")
    void shouldExtractExpiration() {
        String token = jwtService.generateToken("engineer@taskapi.dev");

        var expiration = jwtService.extractExpiration(token);

        assertNotNull(expiration);
        assertTrue(expiration.getTime() > System.currentTimeMillis());
    }
}
