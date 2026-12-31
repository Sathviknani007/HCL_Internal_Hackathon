package com.hackathon.backend.mapper;

import com.hackathon.backend.dto.application.ApplicationHistoryResponse;
import com.hackathon.backend.dto.application.ApplicationResponse;
import com.hackathon.backend.dto.application.ApplicationStatusResponse;
import com.hackathon.backend.dto.application.ApplicationSummaryResponse;
import com.hackathon.backend.dto.approval.ApprovalDecisionResponse;
import com.hackathon.backend.dto.card.IssuedCardResponse;
import com.hackathon.backend.entity.ApplicationStatusHistory;
import com.hackathon.backend.entity.CreditCardApplication;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ApplicationMapper {

    public ApplicationResponse toResponse(
            CreditCardApplication app,
            List<ApplicationStatusHistory> history,
            ApprovalDecisionResponse approvalDecision,
            IssuedCardResponse issuedCard
    ) {
        return new ApplicationResponse(
                app.getId(),
                app.getApplicationReference(),
                app.getCustomer().getId(),
                app.getStatus(),
                app.getSubmittedAt(),
                app.getAnnualSalarySnapshot(),
                app.getSalaryCurrencySnapshot(),
                app.getExistingCreditCardCountSnapshot(),
                app.getEmploymentStatusSnapshot(),
                app.getEmployerNameSnapshot(),
                app.getOccupationSnapshot(),
                app.getIdentityDocumentTypeSnapshot(),
                app.getMaskedIdentityDocumentIdSnapshot(),
                app.getEvaluatedCreditScore(),
                app.getCreditScoreSource(),
                app.getCreditScoreReason(),
                app.getCreditAssessedAt(),
                toHistoryResponses(history),
                approvalDecision,
                issuedCard,
                app.getCreatedAt(),
                app.getUpdatedAt()
        );
    }

    public ApplicationResponse toResponse(CreditCardApplication app, List<ApplicationStatusHistory> history) {
        return toResponse(app, history, null, null);
    }

    public ApplicationSummaryResponse toSummaryResponse(CreditCardApplication app) {
        return new ApplicationSummaryResponse(
                app.getId(),
                app.getApplicationReference(),
                app.getStatus(),
                app.getAnnualSalarySnapshot(),
                app.getSalaryCurrencySnapshot(),
                app.getExistingCreditCardCountSnapshot(),
                app.getEvaluatedCreditScore(),
                app.getSubmittedAt(),
                app.getCreditAssessedAt()
        );
    }

    public ApplicationStatusResponse toStatusResponse(CreditCardApplication app, List<ApplicationStatusHistory> history) {
        return new ApplicationStatusResponse(
                app.getId(),
                app.getApplicationReference(),
                app.getStatus(),
                app.getEvaluatedCreditScore(),
                app.getSubmittedAt(),
                app.getCreditAssessedAt(),
                toHistoryResponses(history)
        );
    }

    public List<ApplicationHistoryResponse> toHistoryResponses(List<ApplicationStatusHistory> history) {
        if (history == null) {
            return List.of();
        }
        return history.stream()
                .map(entry -> new ApplicationHistoryResponse(
                        entry.getId(),
                        entry.getPreviousStatus(),
                        entry.getNewStatus(),
                        entry.getReason(),
                        entry.getChangedAt()
                ))
                .toList();
    }
}
