package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.application.ApplicationResponse;
import com.hackathon.backend.dto.application.ApplicationStatusResponse;
import com.hackathon.backend.dto.application.ApplicationSummaryResponse;
import com.hackathon.backend.dto.application.SubmitApplicationRequest;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.CreditCardApplicationService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Credit card application submission, tracking, and status endpoints")
public class CreditCardApplicationController {

    private final CreditCardApplicationService applicationService;

    @PostMapping
    @Operation(summary = "Submit a new credit card application and trigger credit rating")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Application submitted and credit score assessed"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error or incomplete customer profile"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthenticated"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Customer profile not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Duplicate idempotency key")
    })
    public ResponseEntity<ApiResponse<ApplicationResponse>> submitApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) SubmitApplicationRequest request
    ) {
        ApplicationResponse response = applicationService.submitApplication(principal, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Application submitted and credit assessment completed", response));
    }

    @GetMapping
    @Operation(summary = "List credit card applications for the authenticated customer")
    public ResponseEntity<ApiResponse<Page<ApplicationSummaryResponse>>> getMyApplications(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(applicationService.getMyApplications(principal, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Retrieve details of an application owned by the authenticated customer")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(applicationService.getMyApplicationById(principal, id)));
    }

    @GetMapping("/{id}/status")
    @Operation(summary = "Retrieve status and transition history for an owned application")
    public ResponseEntity<ApiResponse<ApplicationStatusResponse>> getApplicationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(applicationService.getMyApplicationStatus(principal, id)));
    }
}
