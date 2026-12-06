package com.cezar.taskapi.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Payload for registering a new user account")
public class RegisterRequest {

    @Schema(description = "Full name of the user", example = "Alex Rivera")
    @NotBlank(message = "Name is required")
    @Size(min = 3, max = 100, message = "Name must be between 3 and 100 characters")
    private String name;

    @Schema(description = "Unique email address", example = "alex@engineering.dev")
    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid address")
    private String email;

    @Schema(description = "Account password (minimum 6 characters)", example = "securePass123")
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
}
