package com.hackathon.backend.dto.pin;

import java.util.UUID;

public record VerifyPinResponse(
        UUID cardId,
        String maskedCardNumber,
        boolean verified,
        String message
) {
}
