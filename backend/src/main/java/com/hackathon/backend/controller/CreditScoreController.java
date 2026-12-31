package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.creditrating.CreditScoreResponse;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.CreditRatingService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/credit-scores")
@RequiredArgsConstructor
@Tag(name = "Credit Scores", description = "Read-only authenticated customer credit score endpoints")
public class CreditScoreController {

    private final CreditRatingService creditRatingService;

    @GetMapping("/me")
    @Operation(summary = "Retrieve the authenticated customer's current credit score")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Credit score retrieved"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthenticated"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Credit score not found")
    })
    public ResponseEntity<ApiResponse<CreditScoreResponse>> getMyCreditScore(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(creditRatingService.getMyCreditScore(principal)));
    }
}
