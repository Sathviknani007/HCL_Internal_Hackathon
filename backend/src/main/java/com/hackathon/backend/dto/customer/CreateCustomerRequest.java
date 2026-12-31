package com.hackathon.backend.dto.customer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateCustomerRequest(
        @NotBlank(message = "First name is required")
        @Size(min = 1, max = 100, message = "First name must be between 1 and 100 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(min = 1, max = 100, message = "Last name must be between 1 and 100 characters")
        String lastName,

        @Email(message = "Email must be valid")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+]?[0-9\\-()\\s]{7,25}$", message = "Phone number format is invalid")
        String phoneNumber,

        @Past(message = "Date of birth must be in the past")
        LocalDate dateOfBirth,

        @Size(max = 500, message = "Address must not exceed 500 characters")
        String address,

        @NotNull(message = "Employment details are required")
        @Valid
        EmploymentDetailsRequest employmentDetails,

        @NotNull(message = "Existing credit card count is required")
        @Min(value = 0, message = "Existing credit card count must not be negative")
        Integer existingCreditCardCount,

        @NotNull(message = "Identity document details are required")
        @Valid
        IdentityDocumentRequest identityDocument
) {
}
