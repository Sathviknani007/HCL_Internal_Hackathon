package com.hackathon.backend.dto.creditrating;

import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;

import java.time.Instant;
import java.util.UUID;

/**
 * Internal contract emitted by Phase 1 CreditRatingService and consumed by
 * Phase 2 approval evaluation without coupling controllers or repositories.
 */
public record CreditAssessmentResult(
        UUID customerId,
        UUID applicationId,
        int score,
        CreditScoreSource source,
        CreditScoreReason reason,
        String ruleVersion,
        Instant evaluatedAt
) {
}
