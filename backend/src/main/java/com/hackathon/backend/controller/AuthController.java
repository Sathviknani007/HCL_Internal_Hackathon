package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.AuthResponse;
import com.hackathon.backend.dto.ForgotPasswordRequest;
import com.hackathon.backend.dto.ForgotPasswordResponse;
import com.hackathon.backend.dto.LoginChallengeResponse;
import com.hackathon.backend.dto.LoginRequest;
import com.hackathon.backend.dto.RefreshTokenRequest;
import com.hackathon.backend.dto.RegisterInitResponse;
import com.hackathon.backend.dto.RegisterRequest;
import com.hackathon.backend.dto.ResetPasswordRequest;
import com.hackathon.backend.dto.UserResponse;
import com.hackathon.backend.dto.VerifyLoginOtpRequest;
import com.hackathon.backend.dto.VerifyRegistrationRequest;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.repository.UserRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.AuthService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(AppConstants.AUTH_BASE_PATH)
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Signup with OTP/email verification, login with mobile OTP, forgot/reset password, token refresh, logout, and current user endpoints")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    @Operation(summary = "Register a new user, generate BZXXXXXX user ID, and send mobile OTP + email verification OTP")
    public ResponseEntity<ApiResponse<RegisterInitResponse>> register(@Valid @RequestBody RegisterRequest request) {
        RegisterInitResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Mobile OTP and verification email sent", response));
    }

    @PostMapping("/register/verify")
    @Operation(summary = "Verify mobile OTP and email OTP to activate account, send welcome email, and issue JWT tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyRegistration(
            @Valid @RequestBody VerifyRegistrationRequest request
    ) {
        AuthResponse response = authService.verifyRegistration(request);
        return ResponseEntity.ok(ApiResponse.ok("Account verified and created successfully", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Validate BZXXXXXX user ID and password, then send mobile OTP for login verification")
    public ResponseEntity<ApiResponse<LoginChallengeResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginChallengeResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Mobile OTP sent for login verification", response));
    }

    @PostMapping("/login/verify-otp")
    @Operation(summary = "Verify login mobile OTP and issue JWT access and refresh tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyLoginOtp(
            @Valid @RequestBody VerifyLoginOtpRequest request
    ) {
        AuthResponse response = authService.verifyLoginOtp(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Validate mobile number and email, then send change-password email to registered email")
    public ResponseEntity<ApiResponse<ForgotPasswordResponse>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Change password email sent to registered email", response));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using the reset token sent to the registered email")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully", null));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate refresh token and issue a new access token pair")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        AuthResponse response = authService.refresh(request);
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed successfully", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the supplied refresh token")
    public ResponseEntity<ApiResponse<Void>> logout(@Valid @RequestBody RefreshTokenRequest request) {
        authService.logout(request);
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    @GetMapping("/me")
    @Operation(summary = "Get the currently authenticated user profile")
    public ResponseEntity<ApiResponse<UserResponse>> me(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ApiResponse.ok(UserResponse.from(user)));
    }
}
