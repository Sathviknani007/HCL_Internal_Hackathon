package com.hackathon.backend.mapper;

import com.hackathon.backend.dto.customer.CustomerResponse;
import com.hackathon.backend.dto.customer.EmploymentDetailsResponse;
import com.hackathon.backend.dto.customer.IdentityDocumentResponse;
import com.hackathon.backend.entity.Customer;
import org.springframework.stereotype.Component;

@Component
public class CustomerMapper {

    public CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getUser().getId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getPhoneNumber(),
                customer.getDateOfBirth(),
                customer.getAddress(),
                new EmploymentDetailsResponse(
                        customer.getEmploymentStatus(),
                        customer.getEmployerName(),
                        customer.getOccupation(),
                        customer.getAnnualSalary(),
                        customer.getSalaryCurrency()
                ),
                customer.getExistingCreditCardCount(),
                new IdentityDocumentResponse(
                        customer.getIdentityDocumentType(),
                        customer.getMaskedIdentityDocumentId()
                ),
                customer.getCreatedAt(),
                customer.getUpdatedAt()
        );
    }
}
