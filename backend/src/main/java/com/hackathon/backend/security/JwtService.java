package com.hackathon.backend.security;

import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

@Service
public class JwtService {

    public static final long PASSWORD_RESET_EXPIRATION_MS = 15 * 60 * 1000L;
    public static final long LOGIN_OTP_TOKEN_EXPIRATION_MS = 5 * 60 * 1000L;

    private final JwtProperties jwtProperties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
        this.signingKey = buildSigningKey(jwtProperties.secret());
    }

    public String generateAccessToken(UserPrincipal principal) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(jwtProperties.accessTokenExpirationMs());

        String role = principal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElse("ROLE_USER");

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(jwtProperties.issuer())
                .subject(principal.getUserId())
                .claims(Map.of(
                        "uid", principal.getId().toString(),
                        "userId", principal.getUserId(),
                        "email", principal.getEmail(),
                        "role", role,
                        "type", "access"
                ))
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    public String generatePasswordResetToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(PASSWORD_RESET_EXPIRATION_MS);

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(jwtProperties.issuer())
                .subject(user.getUserId())
                .claims(Map.of(
                        "uid", user.getId().toString(),
                        "type", "password_reset"
                ))
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    public String extractUserIdFromPasswordResetToken(String token) {
        return extractUserIdFromScopedToken(token, "password_reset", "Invalid or expired password reset token");
    }

    public String generateLoginOtpToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(LOGIN_OTP_TOKEN_EXPIRATION_MS);

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(jwtProperties.issuer())
                .subject(user.getUserId())
                .claims(Map.of(
                        "uid", user.getId().toString(),
                        "type", "login_otp"
                ))
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    public String extractUserIdFromLoginOtpToken(String token) {
        return extractUserIdFromScopedToken(token, "login_otp", "Invalid or expired login OTP challenge token");
    }

    private String extractUserIdFromScopedToken(String token, String expectedType, String errorMessage) {
        try {
            Claims claims = parseClaims(token);
            String tokenType = claims.get("type", String.class);
            Date expiration = claims.getExpiration();
            if (!expectedType.equals(tokenType) || expiration == null || !expiration.after(new Date())) {
                throw new UnauthorizedException(errorMessage);
            }
            return claims.getSubject();
        } catch (JwtException | IllegalArgumentException ex) {
            throw new UnauthorizedException(errorMessage);
        }
    }

    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isAccessTokenValid(String token, String expectedSubject) {
        try {
            Claims claims = parseClaims(token);
            String tokenType = claims.get("type", String.class);
            Date expiration = claims.getExpiration();
            return "access".equals(tokenType)
                    && expectedSubject.equalsIgnoreCase(claims.getSubject())
                    && expiration != null
                    && expiration.after(new Date());
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    public long getAccessTokenExpirationMs() {
        return jwtProperties.accessTokenExpirationMs();
    }

    public long getRefreshTokenExpirationMs() {
        return jwtProperties.refreshTokenExpirationMs();
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(jwtProperties.issuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey buildSigningKey(String secret) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET must be configured");
        }
        byte[] keyBytes;
        try {
            keyBytes = Base64.getDecoder().decode(secret);
            if (keyBytes.length < 32) {
                keyBytes = secret.getBytes(StandardCharsets.UTF_8);
            }
        } catch (IllegalArgumentException ex) {
            keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        if (keyBytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET must be at least 256 bits (32 bytes)");
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
