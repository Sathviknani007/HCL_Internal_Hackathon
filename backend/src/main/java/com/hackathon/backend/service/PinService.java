package com.hackathon.backend.service;

import com.hackathon.backend.dto.notification.UserNotification;
import com.hackathon.backend.dto.pin.PinSetupResponse;
import com.hackathon.backend.dto.pin.SetupPinRequest;
import com.hackathon.backend.dto.pin.VerifyPinRequest;
import com.hackathon.backend.dto.pin.VerifyPinResponse;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CreditCard;
import com.hackathon.backend.entity.PinCredential;
import com.hackathon.backend.exception.ApiException;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.exception.UnauthorizedException;
import com.hackathon.backend.repository.CreditCardRepository;
import com.hackathon.backend.repository.PinCredentialRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.DataMaskingUtils;
import com.hackathon.backend.util.SimulatedCardNumberGenerator;
import com.hackathon.backend.util.TokenHashUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PinService {

    private static final String ENTITY_TYPE_CARD = "CREDIT_CARD";

    private final CreditCardRepository creditCardRepository;
    private final PinCredentialRepository pinCredentialRepository;
    private final PinAttemptService pinAttemptService;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional(noRollbackFor = {UnauthorizedException.class, ApiException.class})
    public VerifyPinResponse verifyCredentials(UserPrincipal principal, VerifyPinRequest request) {
        String correlationId = UUID.randomUUID().toString();
        CreditCard card = loadOwnedCardForUpdate(principal.getId(), request.cardNumber());
        PinCredential cred = validatePendingAndUnlocked(card);

        verifyTempPinAndIdentity(
                principal.getId(),
                card,
                cred,
                request.temporaryPin(),
                request.identityDocumentType().name(),
                request.identityDocumentNumber(),
                correlationId
        );

        return new VerifyPinResponse(
                card.getId(),
                card.getMaskedCardNumber(),
                true,
                "Temporary PIN and identity document verified"
        );
    }

    @Transactional(noRollbackFor = {UnauthorizedException.class, ApiException.class})
    public PinSetupResponse setupPin(UserPrincipal principal, SetupPinRequest request) {
        String correlationId = UUID.randomUUID().toString();

        if (!request.newPin().equals(request.confirmPin())) {
            throw new BadRequestException("New PIN and confirmation PIN do not match");
        }

        CreditCard card = loadOwnedCardForUpdate(principal.getId(), request.cardNumber());
        PinCredential cred = validatePendingAndUnlocked(card);

        verifyTempPinAndIdentity(
                principal.getId(),
                card,
                cred,
                request.temporaryPin(),
                request.identityDocumentType().name(),
                request.identityDocumentNumber(),
                correlationId
        );

        if (request.newPin().equals(request.temporaryPin())
                || (cred.getTempPinHash() != null && passwordEncoder.matches(request.newPin(), cred.getTempPinHash()))) {
            throw new BadRequestException("New PIN must not reuse the temporary PIN");
        }

        Instant now = Instant.now();
        cred.setPinHash(passwordEncoder.encode(request.newPin()));
        cred.setTempPinHash(null); // Permanently invalidate temporary PIN
        cred.setInitialPin(false);
        cred.setFailedAttempts(0);
        cred.setLockedUntil(null);
        cred.setPinChangedAt(now);
        pinCredentialRepository.save(cred);

        card.setStatus(CardStatus.ACTIVE);
        card.setActivatedAt(now);
        creditCardRepository.save(card);

        auditLogService.record(
                AuditEventType.PIN_SETUP_COMPLETED,
                principal.getId(),
                ENTITY_TYPE_CARD,
                card.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "maskedCardNumber=" + card.getMaskedCardNumber()
        );

        auditLogService.record(
                AuditEventType.CARD_ACTIVATED,
                principal.getId(),
                ENTITY_TYPE_CARD,
                card.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "status=" + CardStatus.ACTIVE + ", maskedCardNumber=" + card.getMaskedCardNumber()
        );
        eventPublisher.publishEvent(new NotificationEvent(
                principal.getEmail(),
                new UserNotification(
                        "CARD_ACTIVATED",
                        "Card Activated",
                        "Your card (" + card.getMaskedCardNumber() + ") is now ACTIVE.",
                        card.getApplication().getId(),
                        card.getId(),
                        CardStatus.ACTIVE.name(),
                        now
                )
        ));

        return new PinSetupResponse(
                card.getId(),
                card.getMaskedCardNumber(),
                CardStatus.ACTIVE,
                now,
                "PIN updated and credit card activated successfully"
        );
    }

    private CreditCard loadOwnedCardForUpdate(UUID userId, String rawCardNumber) {
        String normalized = SimulatedCardNumberGenerator.normalizeCardNumber(rawCardNumber);
        if (normalized.isBlank()) {
            throw new BadRequestException("Card number is required");
        }
        String hash = TokenHashUtils.sha256Hex(normalized);
        return creditCardRepository.findByCardNumberHashAndUserIdForUpdate(hash, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Credit card not found"));
    }

    private PinCredential validatePendingAndUnlocked(CreditCard card) {
        if (card.getStatus() != CardStatus.PENDING_ACTIVATION) {
            throw new BadRequestException("Card is already active; first-time PIN setup is not allowed");
        }

        PinCredential cred = pinCredentialRepository.findByCardIdForUpdate(card.getId())
                .orElseThrow(() -> new ResourceNotFoundException("PIN credentials not found for this card"));

        if (!cred.isInitialPin() || cred.getTempPinHash() == null) {
            throw new BadRequestException("Temporary PIN is no longer valid for this card");
        }

        if (cred.getLockedUntil() != null && cred.getLockedUntil().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.LOCKED, "PIN verification is temporarily locked. Please try again later.");
        }

        return cred;
    }

    private void verifyTempPinAndIdentity(
            UUID actorUserId,
            CreditCard card,
            PinCredential cred,
            String submittedTempPin,
            String submittedDocType,
            String submittedDocNumber,
            String correlationId
    ) {
        boolean pinValid = passwordEncoder.matches(submittedTempPin, cred.getTempPinHash());

        // Must match the identity document snapshot captured AT APPLICATION TIME.
        String submittedDocKey = DataMaskingUtils.normalizeIdentityDocumentKey(submittedDocType, submittedDocNumber);
        String submittedDocHash = TokenHashUtils.sha256Hex(submittedDocKey);
        boolean docValid = submittedDocHash.equals(card.getApplication().getIdentityDocumentHashSnapshot());

        if (!pinValid || !docValid) {
            String reason = !pinValid ? "INVALID_TEMPORARY_PIN" : "INVALID_IDENTITY_DOCUMENT";
            boolean lockedNow = pinAttemptService.recordFailure(card.getId(), actorUserId, correlationId, reason);
            if (lockedNow) {
                throw new ApiException(HttpStatus.LOCKED,
                        "Maximum verification attempts exceeded. PIN verification is locked for 15 minutes.");
            }
            throw new UnauthorizedException("Invalid card verification credentials");
        }
    }
}
