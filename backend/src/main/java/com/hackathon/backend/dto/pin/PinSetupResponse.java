package com.hackathon.backend.dto.pin;

import com.hackathon.backend.entity.CardStatus;

import java.time.Instant;
import java.util.UUID;

public record PinSetupResponse(
        UUID cardId,
        String maskedCardNumber,
        CardStatus cardStatus,
        Instant activatedAt,
        String message
) {
}
