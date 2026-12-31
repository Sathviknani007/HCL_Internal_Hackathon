package com.hackathon.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "credit_card_applications")
public class CreditCardApplication extends BaseEntity {

    @Column(name = "application_reference", nullable = false, unique = true, length = 32)
    private String applicationReference;

    @Column(name = "idempotency_key", unique = true, length = 100)
    private String idempotencyKey;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 40)
    private ApplicationStatus status;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt;

    @Column(name = "annual_salary_snapshot", nullable = false, precision = 19, scale = 2)
    private BigDecimal annualSalarySnapshot;

    @Column(name = "salary_currency_snapshot", nullable = false, length = 3)
    private String salaryCurrencySnapshot;

    @Column(name = "existing_credit_card_count_snapshot", nullable = false)
    private Integer existingCreditCardCountSnapshot;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_status_snapshot", nullable = false, length = 30)
    private EmploymentStatus employmentStatusSnapshot;

    @Column(name = "employer_name_snapshot", length = 150)
    private String employerNameSnapshot;

    @Column(name = "occupation_snapshot", length = 150)
    private String occupationSnapshot;

    @Enumerated(EnumType.STRING)
    @Column(name = "identity_document_type_snapshot", nullable = false, length = 40)
    private IdentityDocumentType identityDocumentTypeSnapshot;

    @Column(name = "identity_document_hash_snapshot", nullable = false, length = 64)
    private String identityDocumentHashSnapshot;

    @Column(name = "masked_identity_document_id_snapshot", nullable = false, length = 40)
    private String maskedIdentityDocumentIdSnapshot;

    @Column(name = "evaluated_credit_score")
    private Integer evaluatedCreditScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "credit_score_source", length = 30)
    private CreditScoreSource creditScoreSource;

    @Enumerated(EnumType.STRING)
    @Column(name = "credit_score_reason", length = 60)
    private CreditScoreReason creditScoreReason;

    @Column(name = "credit_assessed_at")
    private Instant creditAssessedAt;
}
