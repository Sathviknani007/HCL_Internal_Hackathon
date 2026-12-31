package com.hackathon.backend.dto;

public record RegisterInitResponse(
        String userId,
        String email,
        String mobileNumber,
        long otpExpiresInMs
) {
}
