package com.hackathon.backend.service;

import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.CreditScore;
import com.hackathon.backend.entity.CreditScoreHistory;
import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.mapper.CreditScoreMapper;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import com.hackathon.backend.repository.CreditScoreHistoryRepository;
import com.hackathon.backend.repository.CreditScoreRepository;
import com.hackathon.backend.validation.CreditScoreCalculator;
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
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CreditRatingServiceTest {

    @Mock private CreditScoreRepository creditScoreRepository;
    @Mock private CreditScoreHistoryRepository creditScoreHistoryRepository;
    @Mock private CreditCardApplicationRepository applicationRepository;
    @Mock private ApplicationStatusHistoryRepository statusHistoryRepository;
    @Mock private AuditLogService auditLogService;
    @Mock private org.springframework.context.ApplicationEventPublisher eventPublisher;

    private CreditRatingService service;
    private Customer customer;
    private CreditCardApplication application;
    private UUID userId;

    @BeforeEach
    void setUp() {
        service = new CreditRatingService(
                creditScoreRepository, creditScoreHistoryRepository, applicationRepository,
                statusHistoryRepository, new CreditScoreCalculator(), new CreditScoreMapper(), auditLogService, eventPublisher
        );
        userId = UUID.randomUUID();
        customer = new Customer();
        customer.setId(UUID.randomUUID());
        application = CreditCardApplication.builder()
                .applicationReference("CCA-2026-TEST0001")
                .customer(customer)
                .status(ApplicationStatus.UNDER_REVIEW)
                .annualSalarySnapshot(new BigDecimal("250000.00"))
                .existingCreditCardCountSnapshot(0)
                .build();
        application.setId(UUID.randomUUID());
    }

    @Test
    void assessApplicationShouldCalculateAndPersistNewScore500() {
        when(creditScoreHistoryRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(creditScoreRepository.findByCustomerId(customer.getId())).thenReturn(Optional.empty());

        CreditAssessmentResult result = service.assessApplication(customer, application, userId, "corr-1");

        assertEquals(500, result.score());
        assertEquals(CreditScoreSource.CALCULATED, result.source());
        assertEquals(ApplicationStatus.CREDIT_SCORE_CALCULATED, application.getStatus());
        verify(creditScoreRepository).save(any(CreditScore.class));
        verify(creditScoreHistoryRepository).save(any(CreditScoreHistory.class));
        verify(auditLogService).record(eq(AuditEventType.CREDIT_SCORE_CALCULATED), eq(userId), any(), any(), any(), eq("corr-1"), any());
    }

    @Test
    void assessApplicationShouldReuseExistingValidScoreWithoutOverwriting() {
        CreditScore existing = CreditScore.builder()
                .customer(customer).score(150).source(CreditScoreSource.CALCULATED)
                .reason(CreditScoreReason.ANNUAL_SALARY_BETWEEN_50000_AND_200000)
                .ruleVersion("1.0").evaluatedAt(Instant.now()).build();
        when(creditScoreHistoryRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(creditScoreRepository.findByCustomerId(customer.getId())).thenReturn(Optional.of(existing));

        CreditAssessmentResult result = service.assessApplication(customer, application, userId, "corr-2");

        assertEquals(150, result.score());
        assertEquals(CreditScoreSource.EXISTING_RETRIEVED, result.source());
        assertEquals(150, existing.getScore());
        verify(auditLogService).record(eq(AuditEventType.CREDIT_SCORE_RETRIEVED), eq(userId), any(), any(), any(), eq("corr-2"), any());
    }

    @Test
    void assessApplicationShouldReturnExistingHistoryIdempotently() {
        CreditScoreHistory prior = CreditScoreHistory.builder()
                .customer(customer).application(application).score(300)
                .source(CreditScoreSource.CALCULATED).reason(CreditScoreReason.TWO_OR_MORE_EXISTING_CARDS)
                .ruleVersion("1.0-PROVISIONAL").evaluatedAt(Instant.now()).build();
        when(creditScoreHistoryRepository.findByApplicationId(application.getId())).thenReturn(Optional.of(prior));

        CreditAssessmentResult result = service.assessApplication(customer, application, userId, "corr-3");

        assertEquals(300, result.score());
        verify(creditScoreRepository, never()).save(any());
    }

    @Test
    void assessApplicationShouldRejectUnsupportedExistingScore() {
        CreditScore invalid = CreditScore.builder()
                .customer(customer).score(720).source(CreditScoreSource.EXISTING_RETRIEVED)
                .reason(CreditScoreReason.EXISTING_VALID_SCORE_REUSED).ruleVersion("legacy").evaluatedAt(Instant.now()).build();
        when(creditScoreHistoryRepository.findByApplicationId(application.getId())).thenReturn(Optional.empty());
        when(creditScoreRepository.findByCustomerId(customer.getId())).thenReturn(Optional.of(invalid));

        assertThrows(BadRequestException.class, () -> service.assessApplication(customer, application, userId, "corr-4"));
    }
}
