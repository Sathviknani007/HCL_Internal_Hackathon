package com.hackathon.backend.dto.application;

import com.hackathon.backend.entity.ApplicationStatus;

import java.time.Instant;
import java.util.UUID;

public record ApplicationHistoryResponse(
        UUID id,
        ApplicationStatus previousStatus,
        ApplicationStatus newStatus,
        String reason,
        Instant changedAt
) {
}
