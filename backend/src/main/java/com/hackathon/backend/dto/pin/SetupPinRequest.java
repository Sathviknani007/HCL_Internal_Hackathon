package com.hackathon.backend.dto.pin;

import com.hackathon.backend.entity.IdentityDocumentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SetupPinRequest(
        @NotBlank(message = "Card number is required")
        @Size(min = 12, max = 24, message = "Card number length is invalid")
        String cardNumber,

        @NotBlank(message = "Temporary PIN is required")
        @Pattern(regexp = "^\\d{4}$", message = "Temporary PIN must be exactly 4 numeric digits")
        String temporaryPin,

        @NotNull(message = "Identity document type is required")
        IdentityDocumentType identityDocumentType,

        @NotBlank(message = "Identity document number is required")
        @Size(min = 4, max = 50, message = "Identity document number must be between 4 and 50 characters")
        String identityDocumentNumber,

        @NotBlank(message = "New PIN is required")
        @Pattern(regexp = "^\\d{4}$", message = "New PIN must be exactly 4 numeric digits")
        String newPin,

        @NotBlank(message = "Confirmation PIN is required")
        @Pattern(regexp = "^\\d{4}$", message = "Confirmation PIN must be exactly 4 numeric digits")
        String confirmPin
) {
}
