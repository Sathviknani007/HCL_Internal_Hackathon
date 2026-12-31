package com.hackathon.backend.dto.notification;

import java.time.Instant;
import java.util.UUID;

/**
 * Redacted, user-specific real-time notification payload.
 * Never includes full card numbers, PINs, identity document numbers, or tokens.
 */
public record UserNotification(
        String type,
        String title,
        String message,
        UUID applicationId,
        UUID cardId,
        String status,
        Instant timestamp
) {
}
