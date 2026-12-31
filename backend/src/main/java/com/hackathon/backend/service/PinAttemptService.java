package com.hackathon.backend.service;

import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.PinCredential;
import com.hackathon.backend.repository.PinCredentialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/**
 * Records failed PIN verification attempts and temporary lockout state.
 * Participates in the caller's locked transaction (which uses noRollbackFor on
 * UnauthorizedException/ApiException) to prevent PostgreSQL self-deadlocks while
 * guaranteeing failure counters and audit rows are committed.
 */
@Service
@RequiredArgsConstructor
public class PinAttemptService {

    public static final int MAX_FAILED_ATTEMPTS = 3;
    public static final Duration LOCKOUT_DURATION = Duration.ofMinutes(15);
    private static final String ENTITY_TYPE_CARD = "CREDIT_CARD";

    private final PinCredentialRepository pinCredentialRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public boolean recordFailure(UUID cardId, UUID actorUserId, String correlationId, String reason) {
        PinCredential cred = pinCredentialRepository.findByCardIdForUpdate(cardId)
                .orElse(null);
        if (cred == null) {
            return false;
        }

        int attempts = cred.getFailedAttempts() + 1;
        cred.setFailedAttempts(attempts);

        boolean locked = false;
        if (attempts >= MAX_FAILED_ATTEMPTS) {
            cred.setLockedUntil(Instant.now().plus(LOCKOUT_DURATION));
            locked = true;
        }
        pinCredentialRepository.save(cred);

        auditLogService.record(
                AuditEventType.PIN_VERIFICATION_FAILED,
                actorUserId,
                ENTITY_TYPE_CARD,
                cardId,
                AuditOutcome.FAILURE,
                correlationId,
                "reason=" + reason + ", failedAttempts=" + attempts
        );

        if (locked) {
            auditLogService.record(
                    AuditEventType.PIN_LOCKED_OUT,
                    actorUserId,
                    ENTITY_TYPE_CARD,
                    cardId,
                    AuditOutcome.FAILURE,
                    correlationId,
                    "lockoutMinutes=" + LOCKOUT_DURATION.toMinutes()
            );
        }

        return locked;
    }
}
