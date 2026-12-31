package com.hackathon.backend.dto.application;

import com.hackathon.backend.entity.ApplicationStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ApplicationStatusResponse(
        UUID applicationId,
        String applicationReference,
        ApplicationStatus status,
        Integer evaluatedCreditScore,
        Instant submittedAt,
        Instant creditAssessedAt,
        List<ApplicationHistoryResponse> history
) {
}
