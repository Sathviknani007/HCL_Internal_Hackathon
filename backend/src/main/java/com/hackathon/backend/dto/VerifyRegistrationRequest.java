package com.hackathon.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerifyRegistrationRequest(
        @NotBlank(message = "User ID is required")
        @Pattern(regexp = "^[bB][zZ]\\d{6}$", message = "User ID must be in the format BZXXXXXX")
        String userId,

        @NotBlank(message = "Mobile OTP is required")
        @Pattern(regexp = "^\\d{6}$", message = "Mobile OTP must be a 6-digit code")
        String mobileOtp,

        @NotBlank(message = "Email OTP is required")
        @Pattern(regexp = "^\\d{6}$", message = "Email OTP must be a 6-digit code")
        String emailOtp
) {
}
