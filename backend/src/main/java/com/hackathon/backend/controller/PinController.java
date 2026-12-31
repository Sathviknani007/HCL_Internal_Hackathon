package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.pin.PinSetupResponse;
import com.hackathon.backend.dto.pin.SetupPinRequest;
import com.hackathon.backend.dto.pin.VerifyPinRequest;
import com.hackathon.backend.dto.pin.VerifyPinResponse;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.PinService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/pin")
@RequiredArgsConstructor
@Tag(name = "PIN Management", description = "First-time PIN verification, setup, and card activation")
public class PinController {

    private final PinService pinService;

    @PostMapping("/verify")
    @Operation(summary = "Verify temporary PIN and application identity document credentials")
    public ResponseEntity<ApiResponse<VerifyPinResponse>> verifyCredentials(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody VerifyPinRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Credentials verified", pinService.verifyCredentials(principal, request)));
    }

    @PostMapping("/setup")
    @Operation(summary = "Verify credentials, set permanent 4-digit PIN, invalidate temporary PIN, and activate card")
    public ResponseEntity<ApiResponse<PinSetupResponse>> setupPin(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SetupPinRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("PIN updated and card activated", pinService.setupPin(principal, request)));
    }
}
