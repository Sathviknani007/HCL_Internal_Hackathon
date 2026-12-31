package com.hackathon.backend.dto.card;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CardType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * One-time issuance payload returned ONLY on the initial application submission response.
 * Subsequent GET endpoints return {@link CardResponse} without full card number or temporary PIN.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record IssuedCardResponse(
        UUID id,
        UUID applicationId,
        CardType cardType,
        String maskedCardNumber,
        String simulatedCardNumber,
        String temporaryPin,
        BigDecimal creditLimit,
        String currency,
        CardStatus status,
        Instant issuedAt
) {
}
