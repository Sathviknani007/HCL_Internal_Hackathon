package com.hackathon.backend.service;

import com.hackathon.backend.dto.creditrating.CreditAssessmentResult;

/**
 * Integration boundary for Phase 2 approval evaluation.
 *
 * <p>Phase 1 does NOT implement approval decisions, credit limit assignment,
 * card generation, or PIN setup. In Phase 2, an approval service or event listener
 * will consume {@link CreditAssessmentResult} emitted after credit rating completes.
 */
public interface ApprovalEvaluationPort {

    void onCreditAssessmentCompleted(CreditAssessmentResult result);
}
