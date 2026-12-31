package com.hackathon.backend.service;

import com.hackathon.backend.dto.approval.ApprovalDecisionResponse;
import com.hackathon.backend.dto.card.IssuedCardResponse;
import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.dto.notification.UserNotification;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.ApplicationStatusHistory;
import com.hackathon.backend.entity.ApprovalDecision;
import com.hackathon.backend.entity.ApprovalDecisionStatus;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.CardProduct;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.ApprovalDecisionRepository;
import com.hackathon.backend.repository.CardProductRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import com.hackathon.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private static final String ENTITY_TYPE_APPLICATION = "APPLICATION";
    private static final int DOCUMENTS_REQUIRED_SCORE = 50;
    private static final String DOCUMENTS_REQUIRED_MESSAGE =
            "Additional documents are required before this credit card application can be approved.";

    private final ApprovalDecisionRepository approvalDecisionRepository;
    private final CardProductRepository cardProductRepository;
    private final CreditCardApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository statusHistoryRepository;
    private final CardService cardService;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public ApprovalOutcomeResult evaluateAndIssue(
            Customer customer,
            CreditCardApplication application,
            CreditAssessmentResult assessment,
            UUID actorUserId,
            String correlationId
    ) {
        Optional<ApprovalDecision> existing = approvalDecisionRepository.findByApplicationId(application.getId());
        if (existing.isPresent()) {
            ApprovalDecision decision = existing.get();
            IssuedCardResponse maskedCard = cardService.getMaskedIssuedCardForApplication(application.getId()).orElse(null);
            return new ApprovalOutcomeResult(toResponse(decision), maskedCard);
        }

        int score = assessment.score();
        Instant now = Instant.now();

        if (score == DOCUMENTS_REQUIRED_SCORE) {
            ApprovalDecision decision = ApprovalDecision.builder()
                    .application(application)
                    .customer(customer)
                    .evaluatedScore(score)
                    .decision(ApprovalDecisionStatus.DOCUMENTS_REQUIRED)
                    .cardProduct(null)
                    .cardType(null)
                    .creditLimit(null)
                    .currency("USD")
                    .message(DOCUMENTS_REQUIRED_MESSAGE)
                    .decidedAt(now)
                    .build();

            ApprovalDecision saved = approvalDecisionRepository.save(decision);
            transitionStatus(application, ApplicationStatus.ADDITIONAL_DOCUMENTS_REQUIRED,
                    "Additional documents requested based on credit score", actorUserId, now);
            applicationRepository.save(application);

            auditLogService.record(
                    AuditEventType.ADDITIONAL_DOCUMENTS_REQUESTED,
                    actorUserId,
                    ENTITY_TYPE_APPLICATION,
                    application.getId(),
                    AuditOutcome.SUCCESS,
                    correlationId,
                    "score=" + score + ", decision=DOCUMENTS_REQUIRED"
            );
            String email = (customer.getUser() != null) ? customer.getUser().getEmail() : customer.getEmail();
            eventPublisher.publishEvent(new NotificationEvent(
                    email,
                    new UserNotification(
                            "ADDITIONAL_DOCUMENTS_REQUIRED",
                            "Additional Documents Required",
                            DOCUMENTS_REQUIRED_MESSAGE,
                            application.getId(),
                            null,
                            ApplicationStatus.ADDITIONAL_DOCUMENTS_REQUIRED.name(),
                            now
                    )
            ));

            return new ApprovalOutcomeResult(toResponse(saved), null);
        }

        CardProduct product = cardProductRepository.findByRequiredScoreAndActiveTrue(score)
                .orElseThrow(() -> new BadRequestException(
                        "Unsupported credit score for approval decision: " + score + ". No card was issued."));

        String approvedMessage = "Application approved for " + product.getDisplayName()
                + " with a credit limit of " + product.getCreditLimit() + " " + product.getCurrency();

        ApprovalDecision decision = ApprovalDecision.builder()
                .application(application)
                .customer(customer)
                .evaluatedScore(score)
                .decision(ApprovalDecisionStatus.APPROVED)
                .cardProduct(product)
                .cardType(product.getCardType())
                .creditLimit(product.getCreditLimit())
                .currency(product.getCurrency())
                .message(approvedMessage)
                .decidedAt(now)
                .build();

        ApprovalDecision saved = approvalDecisionRepository.save(decision);
        transitionStatus(application, ApplicationStatus.APPROVED,
                "Approved for " + product.getCardType(), actorUserId, now);
        applicationRepository.save(application);

        auditLogService.record(
                AuditEventType.APPROVAL_DECISION_RECORDED,
                actorUserId,
                ENTITY_TYPE_APPLICATION,
                application.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "score=" + score + ", decision=APPROVED, cardType=" + product.getCardType()
                        + ", creditLimit=" + product.getCreditLimit()
        );
        String email = (customer.getUser() != null) ? customer.getUser().getEmail() : customer.getEmail();
        eventPublisher.publishEvent(new NotificationEvent(
                email,
                new UserNotification(
                        "APPLICATION_APPROVED",
                        "Application Approved",
                        approvedMessage,
                        application.getId(),
                        null,
                        ApplicationStatus.APPROVED.name(),
                        now
                )
        ));

        IssuedCardResponse issuedCard = cardService.issueCardForApprovedApplication(
                customer, application, product, actorUserId, correlationId
        );

        return new ApprovalOutcomeResult(toResponse(saved), issuedCard);
    }

    @Transactional(readOnly = true)
    public ApprovalDecisionResponse getDecisionForApplication(UserPrincipal principal, UUID applicationId) {
        ApprovalDecision decision = approvalDecisionRepository
                .findByApplicationIdAndCustomerUserId(applicationId, principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Approval decision not found for this application"));
        return toResponse(decision);
    }

    @Transactional(readOnly = true)
    public Optional<ApprovalDecisionResponse> findDecisionResponse(UUID applicationId) {
        return approvalDecisionRepository.findByApplicationId(applicationId).map(this::toResponse);
    }

    private ApprovalDecisionResponse toResponse(ApprovalDecision d) {
        return new ApprovalDecisionResponse(
                d.getId(),
                d.getApplication().getId(),
                d.getEvaluatedScore(),
                d.getDecision(),
                d.getCardType(),
                d.getCreditLimit(),
                d.getCurrency(),
                d.getMessage(),
                d.getDecidedAt()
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

    public record ApprovalOutcomeResult(
            ApprovalDecisionResponse decision,
            IssuedCardResponse issuedCard
    ) {
    }
}
