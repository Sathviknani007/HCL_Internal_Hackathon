package com.hackathon.backend.service;

import com.hackathon.backend.dto.card.IssuedCardResponse;
import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.ApprovalDecision;
import com.hackathon.backend.entity.ApprovalDecisionStatus;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.CardProduct;
import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CardType;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.ApprovalDecisionRepository;
import com.hackathon.backend.repository.CardProductRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApprovalAndCardIssuanceTest {

    @Mock private ApprovalDecisionRepository approvalDecisionRepository;
    @Mock private CardProductRepository cardProductRepository;
    @Mock private CreditCardApplicationRepository applicationRepository;
    @Mock private ApplicationStatusHistoryRepository statusHistoryRepository;
    @Mock private CardService cardService;
    @Mock private AuditLogService auditLogService;
    @Mock private org.springframework.context.ApplicationEventPublisher eventPublisher;

    private ApprovalService approvalService;
    private Customer customer;
    private CreditCardApplication application;
    private UUID userId;

    @BeforeEach
    void setUp() {
        approvalService = new ApprovalService(
                approvalDecisionRepository, cardProductRepository, applicationRepository,
                statusHistoryRepository, cardService, auditLogService, eventPublisher
        );
        userId = UUID.randomUUID();
        customer = new Customer();
        customer.setId(UUID.randomUUID());
        application = CreditCardApplication.builder()
                .applicationReference("CCA-2026-P2TEST01")
                .customer(customer)
                .status(ApplicationStatus.CREDIT_SCORE_CALCULATED)
                .build();
        application.setId(UUID.randomUUID());
    }

    @Test
    void score500ShouldApprovePlatinum40000AndIssueCard() {
        verifyApprovalTier(500, CardType.PLATINUM, new BigDecimal("40000.00"));
    }

    @Test
    void score300ShouldApproveGold20000AndIssueCard() {
        verifyApprovalTier(300, CardType.GOLD, new BigDecimal("20000.00"));
    }

    @Test
    void score150ShouldApproveVisa10000AndIssueCard() {
        verifyApprovalTier(150, CardType.VISA, new BigDecimal("10000.00"));
    }

    @Test
    void score50ShouldRequestDocumentsWithoutIssuingCard() {
        when(approvalDecisionRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(approvalDecisionRepository.save(any(ApprovalDecision.class))).thenAnswer(inv -> {
            ApprovalDecision d = inv.getArgument(0);
            d.setId(UUID.randomUUID());
            return d;
        });

        CreditAssessmentResult assessment = new CreditAssessmentResult(
                customer.getId(), application.getId(), 50, CreditScoreSource.CALCULATED,
                CreditScoreReason.ANNUAL_SALARY_BELOW_50000, "1.0-PROVISIONAL", Instant.now()
        );

        ApprovalService.ApprovalOutcomeResult result =
                approvalService.evaluateAndIssue(customer, application, assessment, userId, "corr-50");

        assertEquals(ApprovalDecisionStatus.DOCUMENTS_REQUIRED, result.decision().decision());
        assertNull(result.decision().cardType());
        assertNull(result.issuedCard());
        assertEquals(ApplicationStatus.ADDITIONAL_DOCUMENTS_REQUIRED, application.getStatus());
        verify(cardService, never()).issueCardForApprovedApplication(any(), any(), any(), any(), any());
        verify(auditLogService).record(eq(AuditEventType.ADDITIONAL_DOCUMENTS_REQUESTED), eq(userId), any(), any(), any(), eq("corr-50"), any());
    }

    @Test
    void unsupportedScoreShouldFailWithoutIssuingCard() {
        when(approvalDecisionRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(cardProductRepository.findByRequiredScoreAndActiveTrue(250)).thenReturn(Optional.empty());

        CreditAssessmentResult assessment = new CreditAssessmentResult(
                customer.getId(), application.getId(), 250, CreditScoreSource.EXISTING_RETRIEVED,
                CreditScoreReason.EXISTING_VALID_SCORE_REUSED, "1.0-PROVISIONAL", Instant.now()
        );

        assertThrows(BadRequestException.class,
                () -> approvalService.evaluateAndIssue(customer, application, assessment, userId, "corr-bad"));
        verify(cardService, never()).issueCardForApprovedApplication(any(), any(), any(), any(), any());
    }

    private void verifyApprovalTier(int score, CardType type, BigDecimal limit) {
        CardProduct product = CardProduct.builder()
                .cardType(type).displayName(type.name() + " Card").requiredScore(score)
                .creditLimit(limit).currency("USD").active(true).build();
        product.setId(UUID.randomUUID());

        when(approvalDecisionRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(cardProductRepository.findByRequiredScoreAndActiveTrue(score)).thenReturn(Optional.of(product));
        when(approvalDecisionRepository.save(any(ApprovalDecision.class))).thenAnswer(inv -> {
            ApprovalDecision d = inv.getArgument(0);
            d.setId(UUID.randomUUID());
            return d;
        });
        when(cardService.issueCardForApprovedApplication(eq(customer), eq(application), eq(product), eq(userId), any()))
                .thenReturn(new IssuedCardResponse(UUID.randomUUID(), application.getId(), type,
                        "**** **** **** 1234", "9999001234561234", "0421", limit, "USD",
                        CardStatus.PENDING_ACTIVATION, Instant.now()));

        CreditAssessmentResult assessment = new CreditAssessmentResult(
                customer.getId(), application.getId(), score, CreditScoreSource.CALCULATED,
                CreditScoreReason.ANNUAL_SALARY_ABOVE_200000, "1.0-PROVISIONAL", Instant.now()
        );

        ApprovalService.ApprovalOutcomeResult result =
                approvalService.evaluateAndIssue(customer, application, assessment, userId, "corr-" + score);

        assertEquals(ApprovalDecisionStatus.APPROVED, result.decision().decision());
        assertEquals(type, result.decision().cardType());
        assertEquals(limit, result.decision().creditLimit());
        assertEquals(CardStatus.PENDING_ACTIVATION, result.issuedCard().status());
        assertEquals(ApplicationStatus.APPROVED, application.getStatus());
    }
}
