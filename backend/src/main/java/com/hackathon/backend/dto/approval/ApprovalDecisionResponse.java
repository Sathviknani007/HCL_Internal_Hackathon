package com.hackathon.backend.dto.approval;

import com.hackathon.backend.entity.ApprovalDecisionStatus;
import com.hackathon.backend.entity.CardType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ApprovalDecisionResponse(
        UUID id,
        UUID applicationId,
        Integer evaluatedScore,
        ApprovalDecisionStatus decision,
        CardType cardType,
        BigDecimal creditLimit,
        String currency,
        String message,
        Instant decidedAt
) {
}
