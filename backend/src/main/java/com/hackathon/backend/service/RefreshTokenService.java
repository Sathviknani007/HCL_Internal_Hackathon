package com.hackathon.backend.service;

import com.hackathon.backend.entity.RefreshToken;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.UnauthorizedException;
import com.hackathon.backend.repository.RefreshTokenRepository;
import com.hackathon.backend.security.JwtProperties;
import com.hackathon.backend.util.TokenHashUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final int TOKEN_BYTE_LENGTH = 48;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtProperties jwtProperties;

    @Transactional
    public String createRefreshToken(User user) {
        String rawToken = generateOpaqueToken();
        String tokenHash = TokenHashUtils.sha256Hex(rawToken);
        Instant expiresAt = Instant.now().plusMillis(jwtProperties.refreshTokenExpirationMs());

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(tokenHash)
                .expiresAt(expiresAt)
                .revoked(false)
                .build();

        refreshTokenRepository.save(refreshToken);
        return rawToken;
    }

    @Transactional
    public RefreshToken verifyAndConsume(String rawToken) {
        String tokenHash = TokenHashUtils.sha256Hex(rawToken);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (stored.isRevoked()) {
            // Potential token reuse: revoke all active sessions for this user
            refreshTokenRepository.revokeAllByUser(stored.getUser());
            throw new UnauthorizedException("Refresh token has been revoked");
        }

        if (stored.getExpiresAt().isBefore(Instant.now())) {
            stored.setRevoked(true);
            refreshTokenRepository.save(stored);
            throw new UnauthorizedException("Refresh token has expired");
        }

        stored.setRevoked(true);
        return refreshTokenRepository.save(stored);
    }

    @Transactional
    public void revokeToken(String rawToken) {
        String tokenHash = TokenHashUtils.sha256Hex(rawToken);
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    @Transactional
    public int revokeAllForUser(User user) {
        return refreshTokenRepository.revokeAllByUser(user);
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[TOKEN_BYTE_LENGTH];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
