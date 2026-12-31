package com.hackathon.backend.dto;

public record ForgotPasswordResponse(
        String userId,
        String resetToken,
        long expiresInMs
) {
}
