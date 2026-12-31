package com.hackathon.backend.dto.application;

import com.hackathon.backend.entity.ApplicationStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ApplicationSummaryResponse(
        UUID id,
        String applicationReference,
        ApplicationStatus status,
        BigDecimal annualSalarySnapshot,
        String salaryCurrencySnapshot,
        Integer existingCreditCardCountSnapshot,
        Integer evaluatedCreditScore,
        Instant submittedAt,
        Instant creditAssessedAt
) {
}
