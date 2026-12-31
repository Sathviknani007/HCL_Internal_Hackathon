package com.hackathon.backend.dto.application;

import com.hackathon.backend.dto.approval.ApprovalDecisionResponse;
import com.hackathon.backend.dto.card.IssuedCardResponse;
import com.hackathon.backend.entity.ApplicationStatus;
import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.entity.EmploymentStatus;
import com.hackathon.backend.entity.IdentityDocumentType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ApplicationResponse(
        UUID id,
        String applicationReference,
        UUID customerId,
        ApplicationStatus status,
        Instant submittedAt,
        BigDecimal annualSalarySnapshot,
        String salaryCurrencySnapshot,
        Integer existingCreditCardCountSnapshot,
        EmploymentStatus employmentStatusSnapshot,
        String employerNameSnapshot,
        String occupationSnapshot,
        IdentityDocumentType identityDocumentTypeSnapshot,
        String maskedIdentityDocumentIdSnapshot,
        Integer evaluatedCreditScore,
        CreditScoreSource creditScoreSource,
        CreditScoreReason creditScoreReason,
        Instant creditAssessedAt,
        List<ApplicationHistoryResponse> statusHistory,
        ApprovalDecisionResponse approvalDecision,
        IssuedCardResponse issuedCard,
        Instant createdAt,
        Instant updatedAt
) {
}
