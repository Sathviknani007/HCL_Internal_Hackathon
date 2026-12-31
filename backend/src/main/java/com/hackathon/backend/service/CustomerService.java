package com.hackathon.backend.service;

import com.hackathon.backend.dto.customer.CreateCustomerRequest;
import com.hackathon.backend.dto.customer.CustomerResponse;
import com.hackathon.backend.dto.customer.UpdateCustomerRequest;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.mapper.CustomerMapper;
import com.hackathon.backend.repository.CustomerRepository;
import com.hackathon.backend.repository.UserRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.DataMaskingUtils;
import com.hackathon.backend.util.TokenHashUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private static final String DEFAULT_CURRENCY = "USD";
    private static final String ENTITY_TYPE = "CUSTOMER";

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final CustomerMapper customerMapper;
    private final AuditLogService auditLogService;

    @Transactional
    public CustomerResponse createCustomer(UserPrincipal principal, CreateCustomerRequest request) {
        UUID userId = principal.getId();
        if (customerRepository.existsByUserId(userId)) {
            throw new ConflictException("A customer profile already exists for this account");
        }

        String docKey = DataMaskingUtils.normalizeIdentityDocumentKey(
                request.identityDocument().documentType().name(),
                request.identityDocument().documentNumber()
        );
        String docHash = TokenHashUtils.sha256Hex(docKey);
        if (customerRepository.existsByIdentityDocumentHash(docHash)) {
            throw new ConflictException("A customer profile with this identity document already exists");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));

        String email = (request.email() != null && !request.email().isBlank())
                ? request.email().trim().toLowerCase()
                : user.getEmail();

        String currency = (request.employmentDetails().salaryCurrency() != null
                && !request.employmentDetails().salaryCurrency().isBlank())
                ? request.employmentDetails().salaryCurrency().trim().toUpperCase()
                : DEFAULT_CURRENCY;

        Customer customer = Customer.builder()
                .user(user)
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(email)
                .phoneNumber(request.phoneNumber().trim())
                .dateOfBirth(request.dateOfBirth())
                .address(trimOrNull(request.address()))
                .employmentStatus(request.employmentDetails().employmentStatus())
                .employerName(trimOrNull(request.employmentDetails().employerName()))
                .occupation(trimOrNull(request.employmentDetails().occupation()))
                .annualSalary(request.employmentDetails().annualSalary())
                .salaryCurrency(currency)
                .existingCreditCardCount(request.existingCreditCardCount())
                .identityDocumentType(request.identityDocument().documentType())
                .identityDocumentHash(docHash)
                .maskedIdentityDocumentId(DataMaskingUtils.maskIdentityDocumentNumber(
                        request.identityDocument().documentNumber()))
                .build();

        Customer saved;
        try {
            saved = customerRepository.save(customer);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("A customer profile with this account or identity document already exists");
        }

        auditLogService.record(
                AuditEventType.CUSTOMER_CREATED,
                userId,
                ENTITY_TYPE,
                saved.getId(),
                AuditOutcome.SUCCESS,
                null,
                "Customer profile created"
        );

        return customerMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public CustomerResponse getMyProfile(UserPrincipal principal) {
        return customerMapper.toResponse(getEntityByUserId(principal.getId()));
    }

    @Transactional
    public CustomerResponse updateMyProfile(UserPrincipal principal, UpdateCustomerRequest request) {
        UUID userId = principal.getId();
        Customer customer = getEntityByUserId(userId);

        if (request.identityDocument() != null) {
            String docKey = DataMaskingUtils.normalizeIdentityDocumentKey(
                    request.identityDocument().documentType().name(),
                    request.identityDocument().documentNumber()
            );
            String docHash = TokenHashUtils.sha256Hex(docKey);
            if (customerRepository.existsByIdentityDocumentHashAndUserIdNot(docHash, userId)) {
                throw new ConflictException("Another customer profile already uses this identity document");
            }
            customer.setIdentityDocumentType(request.identityDocument().documentType());
            customer.setIdentityDocumentHash(docHash);
            customer.setMaskedIdentityDocumentId(DataMaskingUtils.maskIdentityDocumentNumber(
                    request.identityDocument().documentNumber()));
        }

        String email = (request.email() != null && !request.email().isBlank())
                ? request.email().trim().toLowerCase()
                : customer.getEmail();

        String currency = (request.employmentDetails().salaryCurrency() != null
                && !request.employmentDetails().salaryCurrency().isBlank())
                ? request.employmentDetails().salaryCurrency().trim().toUpperCase()
                : customer.getSalaryCurrency();

        customer.setFirstName(request.firstName().trim());
        customer.setLastName(request.lastName().trim());
        customer.setEmail(email);
        customer.setPhoneNumber(request.phoneNumber().trim());
        customer.setDateOfBirth(request.dateOfBirth());
        customer.setAddress(trimOrNull(request.address()));
        customer.setEmploymentStatus(request.employmentDetails().employmentStatus());
        customer.setEmployerName(trimOrNull(request.employmentDetails().employerName()));
        customer.setOccupation(trimOrNull(request.employmentDetails().occupation()));
        customer.setAnnualSalary(request.employmentDetails().annualSalary());
        customer.setSalaryCurrency(currency);
        customer.setExistingCreditCardCount(request.existingCreditCardCount());

        Customer saved;
        try {
            saved = customerRepository.save(customer);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Identity document is already associated with another customer");
        }

        auditLogService.record(
                AuditEventType.CUSTOMER_UPDATED,
                userId,
                ENTITY_TYPE,
                saved.getId(),
                AuditOutcome.SUCCESS,
                null,
                "Customer profile updated"
        );

        return customerMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Customer getEntityByUserId(UUID userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
    }

    private String trimOrNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
