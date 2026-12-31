package com.hackathon.backend.service;

import com.hackathon.backend.dto.customer.CreateCustomerRequest;
import com.hackathon.backend.dto.customer.CustomerResponse;
import com.hackathon.backend.dto.customer.EmploymentDetailsRequest;
import com.hackathon.backend.dto.customer.IdentityDocumentRequest;
import com.hackathon.backend.dto.customer.UpdateCustomerRequest;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.entity.EmploymentStatus;
import com.hackathon.backend.entity.IdentityDocumentType;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.mapper.CustomerMapper;
import com.hackathon.backend.repository.CustomerRepository;
import com.hackathon.backend.repository.UserRepository;
import com.hackathon.backend.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock private CustomerRepository customerRepository;
    @Mock private UserRepository userRepository;
    @Mock private AuditLogService auditLogService;

    private CustomerService customerService;
    private User user;
    private UserPrincipal principal;

    @BeforeEach
    void setUp() {
        customerService = new CustomerService(customerRepository, userRepository, new CustomerMapper(), auditLogService);
        user = User.builder().username("alice").email("alice@example.com").passwordHash("hash").role(Role.ROLE_USER).enabled(true).build();
        user.setId(UUID.randomUUID());
        principal = new UserPrincipal(user);
    }

    @Test
    void createCustomerShouldPersistWithMaskedDocAndAudit() {
        CreateCustomerRequest request = sampleCreateRequest("X12345678");
        when(customerRepository.existsByUserId(user.getId())).thenReturn(false);
        when(customerRepository.existsByIdentityDocumentHash(any())).thenReturn(false);
        when(userRepository.findById(user.getId())).thenReturn(Optional.of(user));
        when(customerRepository.save(any(Customer.class))).thenAnswer(inv -> {
            Customer c = inv.getArgument(0);
            c.setId(UUID.randomUUID());
            return c;
        });

        CustomerResponse response = customerService.createCustomer(principal, request);

        assertEquals(user.getId(), response.userId());
        assertEquals("*****5678", response.identityDocument().maskedDocumentNumber());
        assertFalse(response.identityDocument().maskedDocumentNumber().contains("X1234"));
        assertEquals(new BigDecimal("120000.00"), response.employmentDetails().annualSalary());
        verify(auditLogService).record(eq(AuditEventType.CUSTOMER_CREATED), eq(user.getId()), eq("CUSTOMER"), any(), any(), any(), any());
    }

    @Test
    void createCustomerShouldRejectDuplicateUserProfile() {
        when(customerRepository.existsByUserId(user.getId())).thenReturn(true);
        assertThrows(ConflictException.class, () -> customerService.createCustomer(principal, sampleCreateRequest("X12345678")));
    }

    @Test
    void createCustomerShouldRejectDuplicateIdentityDocument() {
        when(customerRepository.existsByUserId(user.getId())).thenReturn(false);
        when(customerRepository.existsByIdentityDocumentHash(any())).thenReturn(true);
        assertThrows(ConflictException.class, () -> customerService.createCustomer(principal, sampleCreateRequest("X12345678")));
    }

    @Test
    void getMyProfileShouldThrowNotFoundWhenMissing() {
        when(customerRepository.findByUserId(user.getId())).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> customerService.getMyProfile(principal));
    }

    @Test
    void updateMyProfileShouldUpdateOwnedCustomerAndAudit() {
        Customer existing = Customer.builder()
                .user(user)
                .firstName("Alice")
                .lastName("Old")
                .email("alice@example.com")
                .phoneNumber("+1-555-0100")
                .employmentStatus(EmploymentStatus.EMPLOYED)
                .annualSalary(new BigDecimal("90000.00"))
                .salaryCurrency("USD")
                .existingCreditCardCount(0)
                .identityDocumentType(IdentityDocumentType.PASSPORT)
                .identityDocumentHash("oldhash")
                .maskedIdentityDocumentId("*****5678")
                .build();
        existing.setId(UUID.randomUUID());

        when(customerRepository.findByUserId(user.getId())).thenReturn(Optional.of(existing));
        when(customerRepository.save(any(Customer.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateCustomerRequest request = new UpdateCustomerRequest(
                "Alice", "New", "alice@example.com", "+1-555-0199",
                LocalDate.of(1992, 1, 10), "100 Main St",
                new EmploymentDetailsRequest(EmploymentStatus.EMPLOYED, "Acme", "Lead", new BigDecimal("220000.00"), "USD"),
                1, null
        );

        CustomerResponse response = customerService.updateMyProfile(principal, request);

        assertEquals("New", response.lastName());
        assertEquals(new BigDecimal("220000.00"), response.employmentDetails().annualSalary());
        assertEquals(1, response.existingCreditCardCount());
        verify(auditLogService).record(eq(AuditEventType.CUSTOMER_UPDATED), eq(user.getId()), eq("CUSTOMER"), eq(existing.getId()), any(), any(), any());
    }

    private CreateCustomerRequest sampleCreateRequest(String docNumber) {
        return new CreateCustomerRequest(
                "Alice", "Smith", "alice@example.com", "+1-555-0101",
                LocalDate.of(1992, 1, 10), "100 Main St",
                new EmploymentDetailsRequest(EmploymentStatus.EMPLOYED, "Acme", "Engineer", new BigDecimal("120000.00"), "USD"),
                1,
                new IdentityDocumentRequest(IdentityDocumentType.PASSPORT, docNumber)
        );
    }
}
