package com.hackathon.backend.dto.application;

import jakarta.validation.constraints.Size;

/**
 * Intentionally excludes client-supplied creditScore, status, userId, cardType,
 * creditLimit, cardNumber, or PIN to prevent mass-assignment vulnerabilities.
 */
public record SubmitApplicationRequest(
        @Size(max = 100, message = "Idempotency key must not exceed 100 characters")
        String idempotencyKey
) {
}
