package com.hackathon.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "First name is required")
        @Size(min = 2, max = 100, message = "First name must be between 2 and 100 characters")
        @Pattern(regexp = "^[a-zA-Z\\s'-]+$", message = "First name may only contain letters, spaces, hyphens, and apostrophes")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(min = 1, max = 100, message = "Last name must be between 1 and 100 characters")
        @Pattern(regexp = "^[a-zA-Z\\s'-]+$", message = "Last name may only contain letters, spaces, hyphens, and apostrophes")
        String lastName,

        @NotBlank(message = "Account number is required")
        @Pattern(regexp = "^\\d{11}$", message = "Account number must be an 11-digit number")
        String accountNumber,

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Mobile number must be 10 to 15 digits")
        String mobileNumber,

        @NotBlank(message = "Address is required")
        @Size(min = 5, max = 255, message = "Address must be between 5 and 255 characters")
        String address,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 100, message = "Email must not exceed 100 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+=\\-]).{8,72}$",
                message = "Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character"
        )
        String password
) {
}
