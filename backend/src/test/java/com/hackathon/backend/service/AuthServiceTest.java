package com.hackathon.backend.service;

import com.hackathon.backend.dto.AuthResponse;
import com.hackathon.backend.dto.ForgotPasswordRequest;
import com.hackathon.backend.dto.ForgotPasswordResponse;
import com.hackathon.backend.dto.LoginChallengeResponse;
import com.hackathon.backend.dto.LoginRequest;
import com.hackathon.backend.dto.RegisterInitResponse;
import com.hackathon.backend.dto.RegisterRequest;
import com.hackathon.backend.dto.ResetPasswordRequest;
import com.hackathon.backend.dto.VerifyLoginOtpRequest;
import com.hackathon.backend.dto.VerifyRegistrationRequest;
import com.hackathon.backend.entity.OtpPurpose;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.repository.UserRepository;
import com.hackathon.backend.security.JwtProperties;
import com.hackathon.backend.security.JwtService;
import com.hackathon.backend.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private RefreshTokenService refreshTokenService;
    @Mock
    private OtpService otpService;
    @Mock
    private SmsOtpService smsOtpService;
    @Mock
    private EmailService emailService;

    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        JwtProperties jwtProperties = new JwtProperties(
                "dGhpcy1pcy1hLXZlcnktc2VjdXJlLTI1Ni1iaXQtc2VjcmV0LWtleS1mb3ItdGVzdHM=",
                900_000L,
                604_800_000L,
                "hcl-hackathon-backend"
        );
        jwtService = new JwtService(jwtProperties);
        authService = new AuthService(
                userRepository,
                passwordEncoder,
                authenticationManager,
                jwtService,
                refreshTokenService,
                otpService,
                smsOtpService,
                emailService
        );
    }

    @Test
    void registerShouldGenerateBZUserIdAndSendMobileAndEmailOtps() {
        RegisterRequest request = new RegisterRequest(
                "Aarav",
                "Sharma",
                "12345678901",
                "9876543210",
                "123 MG Road, Bengaluru",
                "aarav@example.com",
                "StrongPass@123"
        );

        when(userRepository.existsByAccountNumber("12345678901")).thenReturn(false);
        when(userRepository.existsByMobileNumber("9876543210")).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase("aarav@example.com")).thenReturn(false);
        when(userRepository.existsByUserIdIgnoreCase(anyString())).thenReturn(false);
        when(passwordEncoder.encode("StrongPass@123")).thenReturn("encoded-hash");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
        when(otpService.generateOtp(any(User.class), eq(OtpPurpose.SIGNUP_MOBILE), anyLong()))
                .thenReturn("111222");
        when(otpService.generateOtp(any(User.class), eq(OtpPurpose.SIGNUP_EMAIL), anyLong()))
                .thenReturn("333444");

        RegisterInitResponse response = authService.register(request);

        assertTrue(response.userId().matches("^BZ\\d{6}$"));
        assertEquals("aarav@example.com", response.email());
        assertEquals("******3210", response.mobileNumber());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertFalse(userCaptor.getValue().isEnabled());
        assertFalse(userCaptor.getValue().isMobileVerified());
        assertFalse(userCaptor.getValue().isEmailVerified());

        verify(smsOtpService).sendMobileOtp("9876543210", "111222", "SIGNUP_VERIFICATION");
        verify(emailService).sendRegistrationVerificationEmail("aarav@example.com", "Aarav", "333444");
    }

    @Test
    void verifyRegistrationShouldActivateUserSendSuccessEmailAndIssueJwtTokens() {
        User user = User.builder()
                .userId("BZ123456")
                .username("BZ123456")
                .firstName("Aarav")
                .lastName("Sharma")
                .accountNumber("12345678901")
                .mobileNumber("9876543210")
                .address("123 MG Road, Bengaluru")
                .email("aarav@example.com")
                .passwordHash("encoded-hash")
                .role(Role.ROLE_USER)
                .mobileVerified(false)
                .emailVerified(false)
                .enabled(false)
                .build();
        user.setId(UUID.randomUUID());

        when(userRepository.findByUserIdIgnoreCase("BZ123456")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(refreshTokenService.createRefreshToken(user)).thenReturn("refresh-token-value");

        AuthResponse response = authService.verifyRegistration(
                new VerifyRegistrationRequest("bz123456", "111222", "333444")
        );

        assertTrue(user.isEnabled());
        assertTrue(user.isMobileVerified());
        assertTrue(user.isEmailVerified());
        assertNotNull(response.accessToken());
        assertEquals("refresh-token-value", response.refreshToken());
        assertEquals("BZ123456", response.user().userId());

        verify(otpService).verifyAndConsume(user, OtpPurpose.SIGNUP_MOBILE, "111222");
        verify(otpService).verifyAndConsume(user, OtpPurpose.SIGNUP_EMAIL, "333444");
        verify(emailService).sendAccountCreatedEmail("aarav@example.com", "Aarav", "BZ123456");
    }

    @Test
    void registerShouldRejectDuplicateAccountNumber() {
        RegisterRequest request = new RegisterRequest(
                "Aarav",
                "Sharma",
                "12345678901",
                "9876543210",
                "123 MG Road, Bengaluru",
                "aarav@example.com",
                "StrongPass@123"
        );
        when(userRepository.existsByAccountNumber("12345678901")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(request));
    }

    @Test
    void loginAndVerifyOtpShouldSendMobileOtpAndIssueJwtTokens() {
        UUID id = UUID.randomUUID();
        User user = User.builder()
                .userId("BZ123456")
                .username("BZ123456")
                .firstName("Aarav")
                .lastName("Sharma")
                .accountNumber("12345678901")
                .mobileNumber("9876543210")
                .address("123 MG Road")
                .email("aarav@example.com")
                .passwordHash("encoded-hash")
                .role(Role.ROLE_USER)
                .mobileVerified(true)
                .emailVerified(true)
                .enabled(true)
                .build();
        user.setId(id);

        UserPrincipal principal = new UserPrincipal(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(userRepository.findById(id)).thenReturn(Optional.of(user));
        when(otpService.generateOtp(user, OtpPurpose.LOGIN_MOBILE, OtpService.LOGIN_OTP_EXPIRATION_MS))
                .thenReturn("555666");
        when(userRepository.findByUserIdIgnoreCase("BZ123456")).thenReturn(Optional.of(user));
        when(refreshTokenService.createRefreshToken(user)).thenReturn("refresh-token-value");

        LoginChallengeResponse challenge = authService.login(new LoginRequest("bz123456", "StrongPass@123"));

        assertEquals("BZ123456", challenge.userId());
        assertEquals("******3210", challenge.mobileNumber());
        assertNotNull(challenge.loginChallengeToken());
        verify(smsOtpService).sendMobileOtp("9876543210", "555666", "LOGIN_VERIFICATION");

        AuthResponse response = authService.verifyLoginOtp(
                new VerifyLoginOtpRequest(challenge.loginChallengeToken(), "555666")
        );

        assertNotNull(response.accessToken());
        assertEquals("BZ123456", response.user().userId());
        assertTrue(jwtService.isAccessTokenValid(response.accessToken(), "BZ123456"));
        verify(otpService).verifyAndConsume(user, OtpPurpose.LOGIN_MOBILE, "555666");
    }

    @Test
    void forgotAndResetPasswordShouldVerifyMobileAndEmailSendEmailAndUpdatePassword() {
        UUID id = UUID.randomUUID();
        User user = User.builder()
                .userId("BZ654321")
                .username("BZ654321")
                .firstName("Aarav")
                .lastName("Sharma")
                .accountNumber("10987654321")
                .mobileNumber("9876543210")
                .address("123 MG Road")
                .email("aarav@example.com")
                .passwordHash("old-hash")
                .role(Role.ROLE_USER)
                .mobileVerified(true)
                .emailVerified(true)
                .enabled(true)
                .build();
        user.setId(id);

        when(userRepository.findByMobileNumberAndEmailIgnoreCase("9876543210", "aarav@example.com"))
                .thenReturn(Optional.of(user));
        when(userRepository.findByUserIdIgnoreCase("BZ654321")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("NewStrongPass@123")).thenReturn("new-hash");

        ForgotPasswordResponse forgotResponse = authService.forgotPassword(
                new ForgotPasswordRequest("9876543210", "aarav@example.com")
        );

        assertEquals("BZ654321", forgotResponse.userId());
        assertNotNull(forgotResponse.resetToken());
        verify(emailService).sendChangePasswordEmail(
                "aarav@example.com",
                "Aarav",
                "BZ654321",
                forgotResponse.resetToken()
        );

        authService.resetPassword(new ResetPasswordRequest(forgotResponse.resetToken(), "NewStrongPass@123"));

        assertEquals("new-hash", user.getPasswordHash());
        verify(userRepository).save(user);
        verify(refreshTokenService).revokeAllForUser(user);
    }

    @Test
    void forgotPasswordShouldThrowWhenMobileAndEmailDoNotMatch() {
        when(userRepository.findByMobileNumberAndEmailIgnoreCase("9876543210", "wrong@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> authService.forgotPassword(new ForgotPasswordRequest("9876543210", "wrong@example.com"))
        );
    }
}
