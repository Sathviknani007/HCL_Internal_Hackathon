package com.hackathon.backend.dto.customer;

import com.hackathon.backend.entity.IdentityDocumentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record IdentityDocumentRequest(
        @NotNull(message = "Identity document type is required")
        IdentityDocumentType documentType,

        @NotBlank(message = "Identity document number is required")
        @Size(min = 4, max = 50, message = "Identity document number must be between 4 and 50 characters")
        String documentNumber
) {
}
