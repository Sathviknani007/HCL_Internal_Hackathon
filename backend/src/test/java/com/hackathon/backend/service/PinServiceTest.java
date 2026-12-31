package com.hackathon.backend.service;

import com.hackathon.backend.dto.pin.PinSetupResponse;
import com.hackathon.backend.dto.pin.SetupPinRequest;
import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CreditCard;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.IdentityDocumentType;
import com.hackathon.backend.entity.PinCredential;
import com.hackathon.backend.entity.Role;
import com.hackathon.backend.entity.User;
import com.hackathon.backend.exception.ApiException;
import com.hackathon.backend.exception.BadRequestException;
import com.hackathon.backend.exception.UnauthorizedException;
import com.hackathon.backend.repository.CreditCardRepository;
import com.hackathon.backend.repository.PinCredentialRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.DataMaskingUtils;
import com.hackathon.backend.util.TokenHashUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PinServiceTest {

    @Mock private CreditCardRepository creditCardRepository;
    @Mock private PinCredentialRepository pinCredentialRepository;
    @Mock private PinAttemptService pinAttemptService;
    @Mock private AuditLogService auditLogService;
    @Mock private org.springframework.context.ApplicationEventPublisher eventPublisher;

    private PinService pinService;
    private PasswordEncoder encoder;
    private UserPrincipal principal;
    private CreditCard card;
    private PinCredential credential;
    private final String cardNumber = "9999001234567890";
    private final String tempPin = "0421";
    private final String docNumber = "DOC987654";

    @BeforeEach
    void setUp() {
        encoder = new BCryptPasswordEncoder(4); // fast rounds for unit test
        pinService = new PinService(creditCardRepository, pinCredentialRepository, pinAttemptService, encoder, auditLogService, eventPublisher);

        User user = User.builder().username("alice").email("alice@example.com").passwordHash("hash").role(Role.ROLE_USER).enabled(true).build();
        user.setId(UUID.randomUUID());
        principal = new UserPrincipal(user);

        String docHash = TokenHashUtils.sha256Hex(DataMaskingUtils.normalizeIdentityDocumentKey("PASSPORT", docNumber));
        CreditCardApplication app = CreditCardApplication.builder().identityDocumentHashSnapshot(docHash).build();
        app.setId(UUID.randomUUID());

        card = CreditCard.builder()
                .application(app)
                .cardNumberHash(TokenHashUtils.sha256Hex(cardNumber))
                .maskedCardNumber("**** **** **** 7890")
                .status(CardStatus.PENDING_ACTIVATION)
                .build();
        card.setId(UUID.randomUUID());

        credential = PinCredential.builder()
                .card(card)
                .tempPinHash(encoder.encode(tempPin))
                .isInitialPin(true)
                .failedAttempts(0)
                .build();
    }

    @Test
    void setupPinShouldActivateCardAndInvalidateTempPin() {
        when(creditCardRepository.findByCardNumberHashAndUserIdForUpdate(card.getCardNumberHash(), principal.getId()))
                .thenReturn(Optional.of(card));
        when(pinCredentialRepository.findByCardIdForUpdate(card.getId())).thenReturn(Optional.of(credential));

        SetupPinRequest request = new SetupPinRequest(
                cardNumber, tempPin, IdentityDocumentType.PASSPORT, docNumber, "0912", "0912"
        );

        PinSetupResponse response = pinService.setupPin(principal, request);

        assertEquals(CardStatus.ACTIVE, response.cardStatus());
        assertEquals(CardStatus.ACTIVE, card.getStatus());
        assertNull(credential.getTempPinHash());
        assertFalse(credential.isInitialPin());
        assertEquals(0, credential.getFailedAttempts());
    }

    @Test
    void setupPinShouldRejectReusingTemporaryPin() {
        when(creditCardRepository.findByCardNumberHashAndUserIdForUpdate(card.getCardNumberHash(), principal.getId()))
                .thenReturn(Optional.of(card));
        when(pinCredentialRepository.findByCardIdForUpdate(card.getId())).thenReturn(Optional.of(credential));

        SetupPinRequest request = new SetupPinRequest(
                cardNumber, tempPin, IdentityDocumentType.PASSPORT, docNumber, tempPin, tempPin
        );

        assertThrows(BadRequestException.class, () -> pinService.setupPin(principal, request));
    }

    @Test
    void setupPinShouldRejectMismatchedConfirmPin() {
        SetupPinRequest request = new SetupPinRequest(
                cardNumber, tempPin, IdentityDocumentType.PASSPORT, docNumber, "1234", "5678"
        );

        assertThrows(BadRequestException.class, () -> pinService.setupPin(principal, request));
    }

    @Test
    void setupPinShouldRecordFailureOnWrongTempPinOrIdentityDoc() {
        when(creditCardRepository.findByCardNumberHashAndUserIdForUpdate(card.getCardNumberHash(), principal.getId()))
                .thenReturn(Optional.of(card));
        when(pinCredentialRepository.findByCardIdForUpdate(card.getId())).thenReturn(Optional.of(credential));
        when(pinAttemptService.recordFailure(eq(card.getId()), eq(principal.getId()), any(), eq("INVALID_TEMPORARY_PIN")))
                .thenReturn(false);

        SetupPinRequest request = new SetupPinRequest(
                cardNumber, "9999", IdentityDocumentType.PASSPORT, docNumber, "1234", "1234"
        );

        assertThrows(UnauthorizedException.class, () -> pinService.setupPin(principal, request));
        verify(pinAttemptService).recordFailure(eq(card.getId()), eq(principal.getId()), any(), eq("INVALID_TEMPORARY_PIN"));
    }

    @Test
    void setupPinShouldRejectWhenLocked() {
        credential.setLockedUntil(Instant.now().plusSeconds(600));
        when(creditCardRepository.findByCardNumberHashAndUserIdForUpdate(card.getCardNumberHash(), principal.getId()))
                .thenReturn(Optional.of(card));
        when(pinCredentialRepository.findByCardIdForUpdate(card.getId())).thenReturn(Optional.of(credential));

        SetupPinRequest request = new SetupPinRequest(
                cardNumber, tempPin, IdentityDocumentType.PASSPORT, docNumber, "1234", "1234"
        );

        assertThrows(ApiException.class, () -> pinService.setupPin(principal, request));
    }
}
