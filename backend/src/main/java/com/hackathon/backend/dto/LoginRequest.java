package com.hackathon.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record LoginRequest(
        @NotBlank(message = "User ID is required")
        @Pattern(regexp = "^[bB][zZ]\\d{6}$", message = "User ID must be in the format BZXXXXXX")
        String userId,

        @NotBlank(message = "Password is required")
        String password
) {
}
