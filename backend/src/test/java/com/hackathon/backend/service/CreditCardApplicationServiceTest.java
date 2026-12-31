package com.hackathon.backend.service;

import com.hackathon.backend.dto.application.ApplicationResponse;
import com.hackathon.backend.dto.application.SubmitApplicationRequest;
import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.entity.EmploymentStatus;
import com.hackathon.backend.entity.IdentityDocumentType;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.mapper.ApplicationMapper;
import com.hackathon.backend.repository.ApplicationStatusHistoryRepository;
import com.hackathon.backend.repository.CreditCardApplicationRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.ApplicationReferenceGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CreditCardApplicationServiceTest {

    @Mock private CustomerService customerService;
    @Mock private CreditCardApplicationRepository applicationRepository;
    @Mock private ApplicationStatusHistoryRepository statusHistoryRepository;
    @Mock private CreditRatingService creditRatingService;
    @Mock private ApprovalService approvalService;
    @Mock private CardService cardService;
    @Mock private AuditLogService auditLogService;
    @Mock private org.springframework.context.ApplicationEventPublisher eventPublisher;

    private CreditCardApplicationService service;
    private UserPrincipal principal;
    private Customer customer;

    @BeforeEach
    void setUp() {
        service = new CreditCardApplicationService(
                customerService, applicationRepository, statusHistoryRepository,
                creditRatingService, approvalService, cardService,
                new ApplicationReferenceGenerator(), new ApplicationMapper(), auditLogService, eventPublisher
        );
        User user = User.builder().username("bob").email("bob@example.com").passwordHash("hash").role(Role.ROLE_USER).enabled(true).build();
        user.setId(UUID.randomUUID());
        principal = new UserPrincipal(user);

        customer = Customer.builder()
                .user(user).firstName("Bob").lastName("Jones").email("bob@example.com").phoneNumber("+1-555-0102")
                .employmentStatus(EmploymentStatus.EMPLOYED).annualSalary(new BigDecimal("250000.00"))
                .salaryCurrency("USD").existingCreditCardCount(0)
                .identityDocumentType(IdentityDocumentType.PASSPORT)
                .identityDocumentHash("hash123").maskedIdentityDocumentId("*****9876")
                .build();
        customer.setId(UUID.randomUUID());
    }

    @Test
    void submitApplicationShouldPersistSnapshotAndInvokeCreditRating() {
        when(customerService.getEntityByUserId(principal.getId())).thenReturn(customer);
        when(applicationRepository.existsByApplicationReference(any())).thenReturn(false);
        when(applicationRepository.save(any(CreditCardApplication.class))).thenAnswer(inv -> {
            CreditCardApplication app = inv.getArgument(0);
            if (app.getId() == null) app.setId(UUID.randomUUID());
            return app;
        });
        when(creditRatingService.assessApplication(any(), any(), any(), any())).thenAnswer(inv -> {
            CreditCardApplication app = inv.getArgument(1);
            app.setStatus(ApplicationStatus.CREDIT_SCORE_CALCULATED);
            app.setEvaluatedCreditScore(500);
            app.setCreditScoreSource(CreditScoreSource.CALCULATED);
            app.setCreditScoreReason(CreditScoreReason.ANNUAL_SALARY_ABOVE_200000);
            return new CreditAssessmentResult(customer.getId(), app.getId(), 500, CreditScoreSource.CALCULATED,
                    CreditScoreReason.ANNUAL_SALARY_ABOVE_200000, "1.0-PROVISIONAL", Instant.now());
        });
        when(approvalService.evaluateAndIssue(any(), any(), any(), any(), any()))
                .thenReturn(new ApprovalService.ApprovalOutcomeResult(null, null));
        when(statusHistoryRepository.findByApplicationIdOrderByChangedAtAsc(any())).thenReturn(List.of());

        ApplicationResponse response = service.submitApplication(principal, new SubmitApplicationRequest(null));

        assertTrue(response.applicationReference().startsWith("CCA-"));
        assertEquals(ApplicationStatus.CREDIT_SCORE_CALCULATED, response.status());
        assertEquals(500, response.evaluatedCreditScore());
        assertEquals(new BigDecimal("250000.00"), response.annualSalarySnapshot());
        verify(creditRatingService).assessApplication(any(), any(), any(), any());
    }

    @Test
    void submitApplicationShouldRejectDuplicateIdempotencyKeyOwnedByAnotherUser() {
        when(customerService.getEntityByUserId(principal.getId())).thenReturn(customer);
        when(applicationRepository.findByIdempotencyKeyAndCustomerUserId("dup-key", principal.getId())).thenReturn(Optional.empty());
        when(applicationRepository.existsByIdempotencyKey("dup-key")).thenReturn(true);

        assertThrows(ConflictException.class, () -> service.submitApplication(principal, new SubmitApplicationRequest("dup-key")));
    }

    @Test
    void getMyApplicationByIdShouldHideOtherUsersApplication() {
        UUID otherAppId = UUID.randomUUID();
        when(applicationRepository.findByIdAndCustomerUserId(otherAppId, principal.getId())).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getMyApplicationById(principal, otherAppId));
    }

    @Test
    void submitApplicationShouldPropagateRatingFailureForTransactionRollback() {
        when(customerService.getEntityByUserId(principal.getId())).thenReturn(customer);
        when(applicationRepository.existsByApplicationReference(any())).thenReturn(false);
        when(applicationRepository.save(any(CreditCardApplication.class))).thenAnswer(inv -> {
            CreditCardApplication app = inv.getArgument(0);
            if (app.getId() == null) app.setId(UUID.randomUUID());
            return app;
        });
        when(creditRatingService.assessApplication(any(), any(), any(), any()))
                .thenThrow(new IllegalStateException("Simulated credit rating failure"));

        assertThrows(IllegalStateException.class, () -> service.submitApplication(principal, null));
    }
}
