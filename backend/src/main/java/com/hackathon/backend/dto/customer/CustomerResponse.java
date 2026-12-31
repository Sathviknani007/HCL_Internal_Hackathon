package com.hackathon.backend.dto.customer;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record CustomerResponse(
        UUID id,
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        LocalDate dateOfBirth,
        String address,
        EmploymentDetailsResponse employmentDetails,
        Integer existingCreditCardCount,
        IdentityDocumentResponse identityDocument,
        Instant createdAt,
        Instant updatedAt
) {
}
