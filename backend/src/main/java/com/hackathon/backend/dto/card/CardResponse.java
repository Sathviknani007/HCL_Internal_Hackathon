package com.hackathon.backend.dto.card;

import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CardType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CardResponse(
        UUID id,
        UUID applicationId,
        CardType cardType,
        String maskedCardNumber,
        String lastFour,
        BigDecimal creditLimit,
        String currency,
        CardStatus status,
        Instant issuedAt,
        Instant activatedAt,
        boolean pinLocked
) {
}
