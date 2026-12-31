package com.hackathon.backend.dto.customer;

import com.hackathon.backend.entity.EmploymentStatus;

import java.math.BigDecimal;

public record EmploymentDetailsResponse(
        EmploymentStatus employmentStatus,
        String employerName,
        String occupation,
        BigDecimal annualSalary,
        String salaryCurrency
) {
}
