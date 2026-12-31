package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.approval.ApprovalDecisionResponse;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.ApprovalService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Credit card application submission, tracking, and decision endpoints")
public class ApprovalDecisionController {

    private final ApprovalService approvalService;

    @GetMapping("/{id}/decision")
    @Operation(summary = "Retrieve the approval decision for an owned application")
    public ResponseEntity<ApiResponse<ApprovalDecisionResponse>> getDecision(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(approvalService.getDecisionForApplication(principal, id)));
    }
}
