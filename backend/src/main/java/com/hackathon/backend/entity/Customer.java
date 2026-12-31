package com.hackathon.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "customers")
public class Customer extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "address", length = 500)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_status", nullable = false, length = 30)
    private EmploymentStatus employmentStatus;

    @Column(name = "employer_name", length = 150)
    private String employerName;

    @Column(name = "occupation", length = 150)
    private String occupation;

    @Column(name = "annual_salary", nullable = false, precision = 19, scale = 2)
    private BigDecimal annualSalary;

    @Column(name = "salary_currency", nullable = false, length = 3)
    @Builder.Default
    private String salaryCurrency = "USD";

    @Column(name = "existing_credit_card_count", nullable = false)
    @Builder.Default
    private Integer existingCreditCardCount = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "identity_document_type", nullable = false, length = 40)
    private IdentityDocumentType identityDocumentType;

    @Column(name = "identity_document_hash", nullable = false, unique = true, length = 64)
    private String identityDocumentHash;

    @Column(name = "masked_identity_document_id", nullable = false, length = 40)
    private String maskedIdentityDocumentId;
}
