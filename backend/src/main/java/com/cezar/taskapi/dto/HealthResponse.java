package com.cezar.taskapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

@Schema(description = "Service health status response")
public record HealthResponse(
        @Schema(description = "Current service health status", example = "UP")
        String status,

        @Schema(description = "Service identifier", example = "task-manager-api")
        String service,

        @Schema(description = "JVM runtime version", example = "21.0.10")
        String javaVersion,

        @Schema(description = "Server UTC timestamp")
        Instant timestamp
) {
}
