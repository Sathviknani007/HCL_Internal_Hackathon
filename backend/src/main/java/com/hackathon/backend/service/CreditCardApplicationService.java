package com.hackathon.backend.service;

import com.hackathon.backend.dto.application.ApplicationResponse;
import com.hackathon.backend.dto.application.ApplicationStatusResponse;
import com.hackathon.backend.dto.application.ApplicationSummaryResponse;
import com.hackathon.backend.dto.application.SubmitApplicationRequest;
import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.dto.notification.UserNotification;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.ApplicationStatusHistory;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.mapper.ApplicationMapper;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.ApplicationReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CreditCardApplicationService {

    private static final String ENTITY_TYPE = "APPLICATION";
    private static final int MAX_REFERENCE_RETRIES = 5;

    private final CustomerService customerService;
    private final CreditCardApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository statusHistoryRepository;
    private final CreditRatingService creditRatingService;
    private final ApprovalService approvalService;
    private final CardService cardService;
    private final ApplicationReferenceGenerator referenceGenerator;
    private final ApplicationMapper applicationMapper;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public ApplicationResponse submitApplication(UserPrincipal principal, SubmitApplicationRequest request) {
        UUID userId = principal.getId();
        Customer customer = customerService.getEntityByUserId(userId);
        validateCustomerCompleteness(customer);

        String idempotencyKey = (request != null && request.idempotencyKey() != null && !request.idempotencyKey().isBlank())
                ? request.idempotencyKey().trim()
                : null;

        if (idempotencyKey != null) {
            Optional<CreditCardApplication> existingForUser =
                    applicationRepository.findByIdempotencyKeyAndCustomerUserId(idempotencyKey, userId);
            if (existingForUser.isPresent()) {
                CreditCardApplication existing = existingForUser.get();
                List<ApplicationStatusHistory> history =
                        statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(existing.getId());
                return applicationMapper.toResponse(
                        existing,
                        history,
                        approvalService.findDecisionResponse(existing.getId()).orElse(null),
                        cardService.getMaskedIssuedCardForApplication(existing.getId()).orElse(null)
                );
            }
            if (applicationRepository.existsByIdempotencyKey(idempotencyKey)) {
                throw new ConflictException("Duplicate idempotency key");
            }
        }

        String correlationId = UUID.randomUUID().toString();
        Instant now = Instant.now();
        String reference = generateUniqueReference();

        CreditCardApplication application = CreditCardApplication.builder()
                .applicationReference(reference)
                .idempotencyKey(idempotencyKey)
                .customer(customer)
                .status(ApplicationStatus.SUBMITTED)
                .submittedAt(now)
                .annualSalarySnapshot(customer.getAnnualSalary())
                .salaryCurrencySnapshot(customer.getSalaryCurrency())
                .existingCreditCardCountSnapshot(customer.getExistingCreditCardCount())
                .employmentStatusSnapshot(customer.getEmploymentStatus())
                .employerNameSnapshot(customer.getEmployerName())
                .occupationSnapshot(customer.getOccupation())
                .identityDocumentTypeSnapshot(customer.getIdentityDocumentType())
                .identityDocumentHashSnapshot(customer.getIdentityDocumentHash())
                .maskedIdentityDocumentIdSnapshot(customer.getMaskedIdentityDocumentId())
                .build();

        CreditCardApplication saved = applicationRepository.save(application);
        recordStatusHistory(saved, null, ApplicationStatus.SUBMITTED, "Application submitted", userId, now);

        auditLogService.record(
                AuditEventType.APPLICATION_SUBMITTED,
                userId,
                ENTITY_TYPE,
                saved.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "applicationRef=" + saved.getApplicationReference()
        );
        eventPublisher.publishEvent(new NotificationEvent(
                principal.getEmail(),
                new UserNotification(
                        "APPLICATION_SUBMITTED",
                        "Application Submitted",
                        "Your application " + saved.getApplicationReference() + " has been submitted.",
                        saved.getId(),
                        null,
                        ApplicationStatus.SUBMITTED.name(),
                        now
                )
        ));

        transitionStatus(saved, ApplicationStatus.UNDER_REVIEW, "Moved to credit assessment", userId, Instant.now());
        applicationRepository.save(saved);

        auditLogService.record(
                AuditEventType.APPLICATION_STATUS_CHANGED,
                userId,
                ENTITY_TYPE,
                saved.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "previousStatus=" + ApplicationStatus.SUBMITTED + ", newStatus=" + ApplicationStatus.UNDER_REVIEW
        );

        // Synchronous in-process invocation: credit rating -> approval -> card issuance.
        CreditAssessmentResult assessment = creditRatingService.assessApplication(customer, saved, userId, correlationId);
        ApprovalService.ApprovalOutcomeResult approvalOutcome =
                approvalService.evaluateAndIssue(customer, saved, assessment, userId, correlationId);

        List<ApplicationStatusHistory> history =
                statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(saved.getId());
        return applicationMapper.toResponse(saved, history, approvalOutcome.decision(), approvalOutcome.issuedCard());
    }

    @Transactional(readOnly = true)
    public Page<ApplicationSummaryResponse> getMyApplications(UserPrincipal principal, Pageable pageable) {
        return applicationRepository.findByCustomerUserIdOrderBySubmittedAtDesc(principal.getId(), pageable)
                .map(applicationMapper::toSummaryResponse);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getMyApplicationById(UserPrincipal principal, UUID applicationId) {
        CreditCardApplication application = applicationRepository
                .findByIdAndCustomerUserId(applicationId, principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        List<ApplicationStatusHistory> history =
                statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(application.getId());
        return applicationMapper.toResponse(
                application,
                history,
                approvalService.findDecisionResponse(application.getId()).orElse(null),
                cardService.getMaskedIssuedCardForApplication(application.getId()).orElse(null)
        );
    }

    @Transactional(readOnly = true)
    public ApplicationStatusResponse getMyApplicationStatus(UserPrincipal principal, UUID applicationId) {
        CreditCardApplication application = applicationRepository
                .findByIdAndCustomerUserId(applicationId, principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        List<ApplicationStatusHistory> history =
                statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(application.getId());
        return applicationMapper.toStatusResponse(application, history);
    }

    private void validateCustomerCompleteness(Customer customer) {
        if (customer.getAnnualSalary() == null
                || customer.getExistingCreditCardCount() == null
                || customer.getEmploymentStatus() == null
                || customer.getIdentityDocumentType() == null
                || customer.getIdentityDocumentHash() == null) {
            throw new BadRequestException("Customer profile is incomplete for credit card application submission");
        }
    }

    private String generateUniqueReference() {
        for (int attempt = 0; attempt < MAX_REFERENCE_RETRIES; attempt++) {
            String candidate = referenceGenerator.generate();
            if (!applicationRepository.existsByApplicationReference(candidate)) {
                return candidate;
            }
        }
        throw new ConflictException("Unable to generate a unique application reference number. Please retry.");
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
        recordStatusHistory(application, previous, target, reason, actorUserId, timestamp);
    }

    private void recordStatusHistory(
            CreditCardApplication application,
            ApplicationStatus previousStatus,
            ApplicationStatus newStatus,
            String reason,
            UUID changedByUser,
            Instant changedAt
    ) {
        statusHistoryRepository.save(ApplicationStatusHistory.builder()
                .application(application)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .reason(reason)
                .changedByUser(changedByUser)
                .changedAt(changedAt)
                .build());
    }
}
