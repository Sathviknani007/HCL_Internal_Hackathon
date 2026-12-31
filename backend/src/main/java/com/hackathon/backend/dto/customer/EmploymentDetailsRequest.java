package com.hackathon.backend.dto.customer;

import com.hackathon.backend.entity.EmploymentStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record EmploymentDetailsRequest(
        @NotNull(message = "Employment status is required")
        EmploymentStatus employmentStatus,

        @Size(max = 150, message = "Employer name must not exceed 150 characters")
        String employerName,

        @Size(max = 150, message = "Occupation must not exceed 150 characters")
        String occupation,

        @NotNull(message = "Annual salary is required")
        @DecimalMin(value = "0.00", inclusive = true, message = "Annual salary must not be negative")
        @Digits(integer = 17, fraction = 2, message = "Annual salary must have at most 2 decimal places")
        BigDecimal annualSalary,

        @Pattern(regexp = "^[A-Z]{3}$", message = "Salary currency must be a 3-letter ISO code (e.g., USD)")
        String salaryCurrency
) {
}
