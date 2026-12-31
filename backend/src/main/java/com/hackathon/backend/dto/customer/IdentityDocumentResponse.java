package com.hackathon.backend.dto.customer;

import com.hackathon.backend.entity.IdentityDocumentType;

public record IdentityDocumentResponse(
        IdentityDocumentType documentType,
        String maskedDocumentNumber
) {
}
