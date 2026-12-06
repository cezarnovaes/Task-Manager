package com.cezar.taskapi.controller;

import com.cezar.taskapi.dto.HealthResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/health")
@Tag(name = "Health", description = "Public service health and runtime metadata")
public class HealthController {

    @GetMapping
    @Operation(summary = "Health check", description = "Returns current API status, service identifier, JVM version, and UTC timestamp")
    @ApiResponse(responseCode = "200", description = "Service is healthy",
            content = @Content(schema = @Schema(implementation = HealthResponse.class)))
    public ResponseEntity<HealthResponse> health() {
        HealthResponse response = new HealthResponse(
                "UP",
                "task-manager-api",
                System.getProperty("java.version"),
                Instant.now()
        );
        return ResponseEntity.ok(response);
    }
}
