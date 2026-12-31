package com.hackathon.backend.service;

import com.hackathon.backend.entity.OtpPurpose;
import com.hackathon.backend.entity.OtpVerification;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.repository.OtpVerificationRepository;
import com.hackathon.backend.util.TokenHashUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class OtpService {

    public static final long SIGNUP_OTP_EXPIRATION_MS = 10 * 60 * 1000L;
    public static final long LOGIN_OTP_EXPIRATION_MS = 5 * 60 * 1000L;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final OtpVerificationRepository otpVerificationRepository;

    @Transactional
    public String generateOtp(User user, OtpPurpose purpose, long expirationMs) {
        otpVerificationRepository.consumeAllByUserAndPurpose(user, purpose);

        String rawOtp = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        OtpVerification verification = OtpVerification.builder()
                .user(user)
                .purpose(purpose)
                .otpHash(TokenHashUtils.sha256Hex(rawOtp))
                .expiresAt(Instant.now().plusMillis(expirationMs))
                .consumed(false)
                .build();

        otpVerificationRepository.save(verification);
        return rawOtp;
    }

    @Transactional
    public void verifyAndConsume(User user, OtpPurpose purpose, String rawOtp) {
        OtpVerification verification = otpVerificationRepository
                .findTopByUserAndPurposeAndConsumedFalseOrderByCreatedAtDesc(user, purpose)
                .orElseThrow(() -> new BadRequestException("No active OTP found for " + purpose));

        if (verification.getExpiresAt().isBefore(Instant.now())) {
            verification.setConsumed(true);
            otpVerificationRepository.save(verification);
            throw new BadRequestException("OTP has expired");
        }

        String suppliedHash = TokenHashUtils.sha256Hex(rawOtp.trim());
        if (!verification.getOtpHash().equals(suppliedHash)) {
            throw new BadRequestException("Invalid OTP");
        }

        verification.setConsumed(true);
        otpVerificationRepository.save(verification);
    }
}
