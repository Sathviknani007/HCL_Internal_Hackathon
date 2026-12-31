package com.hackathon.backend.dto;

public record LoginChallengeResponse(
        String userId,
        String mobileNumber,
        String loginChallengeToken,
        long expiresInMs
) {
}
