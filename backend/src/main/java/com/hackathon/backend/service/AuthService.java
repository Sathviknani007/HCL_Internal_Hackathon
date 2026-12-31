package com.hackathon.backend.service;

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
import com.hackathon.backend.entity.OtpPurpose;
import com.hackathon.backend.entity.RefreshToken;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.exception.UnauthorizedException;
import com.hackathon.backend.repository.UserRepository;
import com.hackathon.backend.security.JwtService;
import com.hackathon.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int MAX_USER_ID_GENERATION_ATTEMPTS = 20;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final OtpService otpService;
    private final SmsOtpService smsOtpService;
    private final EmailService emailService;

    @Transactional
    public RegisterInitResponse register(RegisterRequest request) {
        String firstName = request.firstName().trim();
        String lastName = request.lastName().trim();
        String accountNumber = request.accountNumber().trim();
        String mobileNumber = request.mobileNumber().trim();
        String address = request.address().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        if (userRepository.existsByAccountNumber(accountNumber)) {
            throw new ConflictException("An account with this account number already exists");
        }
        if (userRepository.existsByMobileNumber(mobileNumber)) {
            throw new ConflictException("An account with this mobile number already exists");
        }
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        String generatedUserId = generateUniqueUserId();

        User user = User.builder()
                .userId(generatedUserId)
                .username(generatedUserId)
                .firstName(firstName)
                .lastName(lastName)
                .accountNumber(accountNumber)
                .mobileNumber(mobileNumber)
                .address(address)
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(Role.ROLE_USER)
                .mobileVerified(false)
                .emailVerified(false)
                .enabled(false)
                .build();

        User savedUser = userRepository.save(user);

        String mobileOtp = otpService.generateOtp(
                savedUser,
                OtpPurpose.SIGNUP_MOBILE,
                OtpService.SIGNUP_OTP_EXPIRATION_MS
        );
        String emailOtp = otpService.generateOtp(
                savedUser,
                OtpPurpose.SIGNUP_EMAIL,
                OtpService.SIGNUP_OTP_EXPIRATION_MS
        );

        smsOtpService.sendMobileOtp(savedUser.getMobileNumber(), mobileOtp, "SIGNUP_VERIFICATION");
        emailService.sendRegistrationVerificationEmail(
                savedUser.getEmail(),
                savedUser.getFirstName(),
                emailOtp
        );

        return new RegisterInitResponse(
                savedUser.getUserId(),
                savedUser.getEmail(),
                maskMobileNumber(savedUser.getMobileNumber()),
                OtpService.SIGNUP_OTP_EXPIRATION_MS
        );
    }

    @Transactional
    public AuthResponse verifyRegistration(VerifyRegistrationRequest request) {
        String normalizedUserId = request.userId().trim().toUpperCase();
        User user = userRepository.findByUserIdIgnoreCase(normalizedUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEnabled() && user.isMobileVerified() && user.isEmailVerified()) {
            throw new ConflictException("Account is already verified");
        }

        otpService.verifyAndConsume(user, OtpPurpose.SIGNUP_MOBILE, request.mobileOtp());
        otpService.verifyAndConsume(user, OtpPurpose.SIGNUP_EMAIL, request.emailOtp());

        user.setMobileVerified(true);
        user.setEmailVerified(true);
        user.setEnabled(true);
        User verifiedUser = userRepository.save(user);

        emailService.sendAccountCreatedEmail(
                verifiedUser.getEmail(),
                verifiedUser.getFirstName(),
                verifiedUser.getUserId()
        );

        return issueTokenPair(verifiedUser);
    }

    @Transactional
    public LoginChallengeResponse login(LoginRequest request) {
        String normalizedUserId = request.userId().trim().toUpperCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedUserId, request.password())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        String mobileOtp = otpService.generateOtp(
                user,
                OtpPurpose.LOGIN_MOBILE,
                OtpService.LOGIN_OTP_EXPIRATION_MS
        );
        smsOtpService.sendMobileOtp(user.getMobileNumber(), mobileOtp, "LOGIN_VERIFICATION");

        String loginChallengeToken = jwtService.generateLoginOtpToken(user);
        return new LoginChallengeResponse(
                user.getUserId(),
                maskMobileNumber(user.getMobileNumber()),
                loginChallengeToken,
                JwtService.LOGIN_OTP_TOKEN_EXPIRATION_MS
        );
    }

    @Transactional
    public AuthResponse verifyLoginOtp(VerifyLoginOtpRequest request) {
        String userId = jwtService.extractUserIdFromLoginOtpToken(request.loginChallengeToken().trim());
        User user = userRepository.findByUserIdIgnoreCase(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled");
        }

        otpService.verifyAndConsume(user, OtpPurpose.LOGIN_MOBILE, request.otp());
        return issueTokenPair(user);
    }

    @Transactional(readOnly = true)
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        String mobileNumber = request.mobileNumber().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        User user = userRepository.findByMobileNumberAndEmailIgnoreCase(mobileNumber, normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No account found matching the provided mobile number and email"
                ));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled");
        }

        String resetToken = jwtService.generatePasswordResetToken(user);
        emailService.sendChangePasswordEmail(
                user.getEmail(),
                user.getFirstName(),
                user.getUserId(),
                resetToken
        );

        return new ForgotPasswordResponse(
                user.getUserId(),
                resetToken,
                JwtService.PASSWORD_RESET_EXPIRATION_MS
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String userId = jwtService.extractUserIdFromPasswordResetToken(request.resetToken().trim());
        User user = userRepository.findByUserIdIgnoreCase(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        refreshTokenService.revokeAllForUser(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        RefreshToken consumed = refreshTokenService.verifyAndConsume(request.refreshToken());
        User user = consumed.getUser();
        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled");
        }
        return issueTokenPair(user);
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        refreshTokenService.revokeToken(request.refreshToken());
    }

    private String generateUniqueUserId() {
        for (int i = 0; i < MAX_USER_ID_GENERATION_ATTEMPTS; i++) {
            String candidate = String.format("BZ%06d", SECURE_RANDOM.nextInt(1_000_000));
            if (!userRepository.existsByUserIdIgnoreCase(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate a unique BankZenith user ID");
    }

    private String maskMobileNumber(String mobileNumber) {
        if (mobileNumber.length() <= 4) {
            return "****";
        }
        return "*".repeat(mobileNumber.length() - 4) + mobileNumber.substring(mobileNumber.length() - 4);
    }

    private AuthResponse issueTokenPair(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal);
        String refreshToken = refreshTokenService.createRefreshToken(user);
        return AuthResponse.bearer(
                accessToken,
                refreshToken,
                jwtService.getAccessTokenExpirationMs(),
                UserResponse.from(user)
        );
    }
}
