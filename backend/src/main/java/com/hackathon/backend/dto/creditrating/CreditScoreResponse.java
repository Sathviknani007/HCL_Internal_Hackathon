package com.hackathon.backend.dto.creditrating;

import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;

import java.time.Instant;
import java.util.UUID;

public record CreditScoreResponse(
        UUID id,
        UUID customerId,
        Integer score,
        CreditScoreSource source,
        CreditScoreReason reason,
        String ruleVersion,
        UUID lastApplicationId,
        Instant evaluatedAt
) {
}
