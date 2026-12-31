package com.hackathon.backend.controller;

import com.hackathon.backend.dto.customer.CustomerResponse;
import com.hackathon.backend.dto.customer.EmploymentDetailsResponse;
import com.hackathon.backend.dto.customer.IdentityDocumentResponse;
import com.hackathon.backend.entity.EmploymentStatus;
import com.hackathon.backend.entity.IdentityDocumentType;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.GlobalExceptionHandler;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.CreditCardApplicationService;
import com.hackathon.backend.service.CreditRatingService;
import com.hackathon.backend.service.CustomerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class Phase1ApiMockMvcTest {

    @Mock private CustomerService customerService;
    @Mock private CreditCardApplicationService applicationService;
    @Mock private CreditRatingService creditRatingService;

    private MockMvc mockMvc;
    private UserPrincipal principal;

    @BeforeEach
    void setUp() {
        User user = User.builder().username("tester").email("tester@example.com").passwordHash("hash").role(Role.ROLE_USER).enabled(true).build();
        user.setId(UUID.randomUUID());
        principal = new UserPrincipal(user);

        HandlerMethodArgumentResolver principalResolver = new HandlerMethodArgumentResolver() {
            @Override
            public boolean supportsParameter(MethodParameter parameter) {
                return parameter.hasParameterAnnotation(AuthenticationPrincipal.class);
            }

            @Override
            public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mav,
                                          NativeWebRequest webRequest, WebDataBinderFactory binderFactory) {
                return principal;
            }
        };

        mockMvc = MockMvcBuilders.standaloneSetup(
                        new CustomerController(customerService),
                        new CreditCardApplicationController(applicationService),
                        new CreditScoreController(creditRatingService)
                )
                .setCustomArgumentResolvers(principalResolver)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void createCustomerShouldReturn201WithMaskedIdentityDoc() throws Exception {
        CustomerResponse response = new CustomerResponse(
                UUID.randomUUID(), principal.getId(), "Jane", "Doe", "jane@example.com", "+1-555-0101",
                null, "100 Main St",
                new EmploymentDetailsResponse(EmploymentStatus.EMPLOYED, "Acme", "Eng", new BigDecimal("250000.00"), "USD"),
                1, new IdentityDocumentResponse(IdentityDocumentType.PASSPORT, "*****5678"),
                Instant.now(), Instant.now()
        );
        when(customerService.createCustomer(any(), any())).thenReturn(response);

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Jane",
                                  "lastName": "Doe",
                                  "email": "jane@example.com",
                                  "phoneNumber": "+1-555-0101",
                                  "address": "100 Main St",
                                  "employmentDetails": {
                                    "employmentStatus": "EMPLOYED",
                                    "employerName": "Acme",
                                    "occupation": "Eng",
                                    "annualSalary": 250000.00,
                                    "salaryCurrency": "USD"
                                  },
                                  "existingCreditCardCount": 1,
                                  "identityDocument": {
                                    "documentType": "PASSPORT",
                                    "documentNumber": "X12345678"
                                  }
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.identityDocument.maskedDocumentNumber").value("*****5678"));
    }

    @Test
    void createCustomerShouldReturn400ForNegativeSalaryAndCards() throws Exception {
        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Jane",
                                  "lastName": "Doe",
                                  "phoneNumber": "+1-555-0101",
                                  "employmentDetails": {
                                    "employmentStatus": "EMPLOYED",
                                    "annualSalary": -500
                                  },
                                  "existingCreditCardCount": -2,
                                  "identityDocument": {
                                    "documentType": "PASSPORT",
                                    "documentNumber": "X12345678"
                                  }
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors").exists());
    }

    @Test
    void getApplicationByIdShouldReturn404WhenNotOwned() throws Exception {
        UUID appId = UUID.randomUUID();
        when(applicationService.getMyApplicationById(any(), any()))
                .thenThrow(new ResourceNotFoundException("Application not found"));

        mockMvc.perform(get("/api/v1/applications/" + appId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void getMyCreditScoreShouldReturn404WhenMissing() throws Exception {
        when(creditRatingService.getMyCreditScore(any()))
                .thenThrow(new ResourceNotFoundException("Credit score not found for this customer"));

        mockMvc.perform(get("/api/v1/credit-scores/me"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
