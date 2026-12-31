package com.hackathon.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ForgotPasswordRequest(
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Mobile number must be 10 to 15 digits")
        String mobileNumber,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        String email
) {
}
