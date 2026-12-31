package com.hackathon.backend.dto.card;

import com.hackathon.backend.entity.CardType;

import java.math.BigDecimal;
import java.util.UUID;

public record CardProductResponse(
        UUID id,
        CardType cardType,
        String displayName,
        Integer requiredScore,
        BigDecimal creditLimit,
        String currency
) {
}
