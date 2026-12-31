package com.hackathon.backend.service;

import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditLog;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public AuditLog record(
            AuditEventType eventType,
            UUID actorUserId,
            String entityType,
            UUID entityId,
            AuditOutcome outcome,
            String correlationId,
            String nonSensitiveMetadata
    ) {
        String effectiveCorrelationId = (correlationId != null && !correlationId.isBlank())
                ? correlationId
                : UUID.randomUUID().toString();

        AuditLog entry = AuditLog.builder()
                .eventType(eventType)
                .actorUserId(actorUserId)
                .entityType(entityType)
                .entityId(entityId)
                .outcome(outcome)
                .correlationId(effectiveCorrelationId)
                .metadata(nonSensitiveMetadata)
                .build();

        AuditLog saved = auditLogRepository.save(entry);
        log.info("AUDIT event={} entityType={} entityId={} outcome={} correlationId={}",
                eventType, entityType, entityId, outcome, effectiveCorrelationId);
        return saved;
    }

    /**
     * Persists audit entries in an independent transaction so security/failure events
     * (such as failed PIN verification or lockout) are never lost on rollback.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AuditLog recordNewTx(
            AuditEventType eventType,
            UUID actorUserId,
            String entityType,
            UUID entityId,
            AuditOutcome outcome,
            String correlationId,
            String nonSensitiveMetadata
    ) {
        return record(eventType, actorUserId, entityType, entityId, outcome, correlationId, nonSensitiveMetadata);
    }
}
