package com.hackathon.backend.service;

import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.dto.creditrating.CreditScoreResponse;
import com.hackathon.backend.dto.notification.UserNotification;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.ApplicationStatusHistory;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.CreditScore;
import com.hackathon.backend.entity.CreditScoreHistory;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.mapper.CreditScoreMapper;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import com.hackathon.backend.repository.CreditScoreHistoryRepository;
import com.hackathon.backend.repository.CreditScoreRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.validation.CreditScoreCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CreditRatingService {

    private static final String ENTITY_TYPE_SCORE = "CREDIT_SCORE";
    private static final String ENTITY_TYPE_APPLICATION = "APPLICATION";

    private final CreditScoreRepository creditScoreRepository;
    private final CreditScoreHistoryRepository creditScoreHistoryRepository;
    private final CreditCardApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository statusHistoryRepository;
    private final CreditScoreCalculator creditScoreCalculator;
    private final CreditScoreMapper creditScoreMapper;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional(readOnly = true)
    public CreditScoreResponse getMyCreditScore(UserPrincipal principal) {
        CreditScore score = creditScoreRepository.findByCustomerUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Credit score not found for this customer"));
        return creditScoreMapper.toResponse(score);
    }

    @Transactional
    public CreditAssessmentResult assessApplication(
            Customer customer,
            CreditCardApplication application,
            UUID actorUserId,
            String correlationId
    ) {
        Optional<CreditScoreHistory> existingHistory = creditScoreHistoryRepository.findByApplicationId(application.getId());
        if (existingHistory.isPresent()) {
            CreditScoreHistory history = existingHistory.get();
            return new CreditAssessmentResult(
                    customer.getId(),
                    application.getId(),
                    history.getScore(),
                    history.getSource(),
                    history.getReason(),
                    history.getRuleVersion(),
                    history.getEvaluatedAt()
            );
        }

        Optional<CreditScore> existingScoreOpt = creditScoreRepository.findByCustomerId(customer.getId());
        Integer existingScoreValue = existingScoreOpt.map(CreditScore::getScore).orElse(null);

        CreditScoreCalculator.CalculationResult calc = creditScoreCalculator.evaluate(
                application.getAnnualSalarySnapshot(),
                application.getExistingCreditCardCountSnapshot(),
                existingScoreValue
        );

        Instant now = Instant.now();

        if (existingScoreOpt.isEmpty()) {
            CreditScore newScore = CreditScore.builder()
                    .customer(customer)
                    .score(calc.score())
                    .source(calc.source())
                    .reason(calc.reason())
                    .ruleVersion(calc.ruleVersion())
                    .lastApplicationId(application.getId())
                    .evaluatedAt(now)
                    .build();
            creditScoreRepository.save(newScore);
        } else {
            // Preserve existing valid score value without overwriting it unnecessarily.
            CreditScore existingScore = existingScoreOpt.get();
            existingScore.setLastApplicationId(application.getId());
            creditScoreRepository.save(existingScore);
        }

        CreditScoreHistory history = CreditScoreHistory.builder()
                .customer(customer)
                .application(application)
                .score(calc.score())
                .source(calc.source())
                .reason(calc.reason())
                .ruleVersion(calc.ruleVersion())
                .evaluatedAt(now)
                .build();
        creditScoreHistoryRepository.save(history);

        transitionStatus(application, ApplicationStatus.CREDIT_SCORE_CALCULATED,
                "Credit assessment completed", actorUserId, now);
        application.setEvaluatedCreditScore(calc.score());
        application.setCreditScoreSource(calc.source());
        application.setCreditScoreReason(calc.reason());
        application.setCreditAssessedAt(now);
        applicationRepository.save(application);

        AuditEventType scoreEvent = (calc.source() == CreditScoreSource.EXISTING_RETRIEVED)
                ? AuditEventType.CREDIT_SCORE_RETRIEVED
                : AuditEventType.CREDIT_SCORE_CALCULATED;

        auditLogService.record(
                scoreEvent,
                actorUserId,
                ENTITY_TYPE_SCORE,
                customer.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "score=" + calc.score() + ", source=" + calc.source() + ", ruleVersion=" + calc.ruleVersion()
        );

        auditLogService.record(
                AuditEventType.APPLICATION_STATUS_CHANGED,
                actorUserId,
                ENTITY_TYPE_APPLICATION,
                application.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "previousStatus=" + ApplicationStatus.UNDER_REVIEW
                        + ", newStatus=" + ApplicationStatus.CREDIT_SCORE_CALCULATED
        );

        auditLogService.record(
                AuditEventType.CREDIT_ASSESSMENT_COMPLETED,
                actorUserId,
                ENTITY_TYPE_APPLICATION,
                application.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "applicationRef=" + application.getApplicationReference() + ", score=" + calc.score()
        );
        eventPublisher.publishEvent(new NotificationEvent(
                customer.getEmail(),
                new UserNotification(
                        "CREDIT_RATING_COMPLETED",
                        "Credit Rating Completed",
                        "Your credit rating has been evaluated: " + calc.score() + ".",
                        application.getId(),
                        null,
                        ApplicationStatus.CREDIT_SCORE_CALCULATED.name(),
                        now
                )
        ));

        return new CreditAssessmentResult(
                customer.getId(),
                application.getId(),
                calc.score(),
                calc.source(),
                calc.reason(),
                calc.ruleVersion(),
                now
        );
    }

    private void transitionStatus(
            CreditCardApplication application,
            ApplicationStatus target,
            String reason,
            UUID actorUserId,
            Instant timestamp
    ) {
        ApplicationStatus previous = application.getStatus();
        if (!previous.canTransitionTo(target)) {
            throw new BadRequestException("Invalid application status transition from " + previous + " to " + target);
        }
        application.setStatus(target);
        statusHistoryRepository.save(ApplicationStatusHistory.builder()
                .application(application)
                .previousStatus(previous)
                .newStatus(target)
                .reason(reason)
                .changedByUser(actorUserId)
                .changedAt(timestamp)
                .build());
    }
}
