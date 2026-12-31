package com.hackathon.backend.dto;

import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String userId,
        String firstName,
        String lastName,
        String accountNumber,
        String mobileNumber,
        String address,
        String email,
        Role role,
        boolean enabled,
        Instant createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getAccountNumber(),
                user.getMobileNumber(),
                user.getAddress(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
