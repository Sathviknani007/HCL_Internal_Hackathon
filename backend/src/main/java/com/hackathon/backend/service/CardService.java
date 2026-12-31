package com.hackathon.backend.service;

import com.hackathon.backend.dto.card.CardProductResponse;
import com.hackathon.backend.dto.card.CardResponse;
import com.hackathon.backend.dto.card.IssuedCardResponse;
import com.hackathon.backend.dto.notification.UserNotification;
import com.hackathon.backend.entity.AuditEventType;
import com.hackathon.backend.entity.AuditOutcome;
import com.hackathon.backend.entity.CardProduct;
import com.hackathon.backend.entity.CardStatus;
import com.hackathon.backend.entity.CreditCard;
import com.hackathon.backend.entity.CreditCardApplication;
import com.hackathon.backend.entity.Customer;
import com.hackathon.backend.entity.PinCredential;
import com.hackathon.backend.exception.ConflictException;
import com.hackathon.backend.exception.ResourceNotFoundException;
import com.hackathon.backend.repository.CardProductRepository;
import com.hackathon.backend.repository.CreditCardRepository;
import com.hackathon.backend.repository.PinCredentialRepository;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.util.SimulatedCardNumberGenerator;
import com.hackathon.backend.util.TokenHashUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CardService {

    private static final String ENTITY_TYPE_CARD = "CREDIT_CARD";
    private static final int MAX_CARD_NUMBER_RETRIES = 5;

    private final CreditCardRepository creditCardRepository;
    private final CardProductRepository cardProductRepository;
    private final PinCredentialRepository pinCredentialRepository;
    private final SimulatedCardNumberGenerator cardNumberGenerator;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;
    private final EmailService emailService;

    @Transactional(readOnly = true)
    public List<CardProductResponse> getActiveCardProducts() {
        return cardProductRepository.findByActiveTrueOrderByCreditLimitDesc().stream()
                .map(product -> new CardProductResponse(
                        product.getId(),
                        product.getCardType(),
                        product.getDisplayName(),
                        product.getRequiredScore(),
                        product.getCreditLimit(),
                        product.getCurrency()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CardResponse> getMyCards(UserPrincipal principal) {
        return creditCardRepository.findByCustomerUserIdOrderByIssuedAtDesc(principal.getId()).stream()
                .map(this::toCardResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CardResponse getMyCardById(UserPrincipal principal, UUID cardId) {
        CreditCard card = creditCardRepository.findByIdAndCustomerUserId(cardId, principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Credit card not found"));
        return toCardResponse(card);
    }

    /**
     * Issues a simulated card + one-time temporary PIN for an approved application.
     * Prevents duplicate card issuance at both service and DB level (UNIQUE application_id).
     */
    @Transactional
    public IssuedCardResponse issueCardForApprovedApplication(
            Customer customer,
            CreditCardApplication application,
            CardProduct product,
            UUID actorUserId,
            String correlationId
    ) {
        Optional<CreditCard> existingCard = creditCardRepository.findByApplicationId(application.getId());
        if (existingCard.isPresent()) {
            CreditCard card = existingCard.get();
            // Never re-expose temporary PIN on retry / duplicate call.
            return new IssuedCardResponse(
                    card.getId(),
                    application.getId(),
                    card.getCardType(),
                    card.getMaskedCardNumber(),
                    null,
                    null,
                    card.getCreditLimit(),
                    card.getCurrency(),
                    card.getStatus(),
                    card.getIssuedAt()
            );
        }

        String rawCardNumber = generateUniqueCardNumber();
        String cardNumberHash = TokenHashUtils.sha256Hex(rawCardNumber);
        String maskedCardNumber = SimulatedCardNumberGenerator.maskCardNumber(rawCardNumber);
        String lastFour = SimulatedCardNumberGenerator.extractLastFour(rawCardNumber);
        String temporaryPin = cardNumberGenerator.generateTemporaryPin();
        Instant now = Instant.now();

        CreditCard card = CreditCard.builder()
                .application(application)
                .customer(customer)
                .cardProduct(product)
                .cardType(product.getCardType())
                .cardNumberHash(cardNumberHash)
                .maskedCardNumber(maskedCardNumber)
                .lastFour(lastFour)
                .creditLimit(product.getCreditLimit())
                .currency(product.getCurrency())
                .status(CardStatus.PENDING_ACTIVATION)
                .issuedAt(now)
                .build();

        CreditCard savedCard = creditCardRepository.save(card);

        PinCredential credential = PinCredential.builder()
                .card(savedCard)
                .tempPinHash(passwordEncoder.encode(temporaryPin))
                .pinHash(null)
                .isInitialPin(true)
                .failedAttempts(0)
                .lockedUntil(null)
                .pinChangedAt(null)
                .build();
        pinCredentialRepository.save(credential);

        auditLogService.record(
                AuditEventType.CARD_ISSUED,
                actorUserId,
                ENTITY_TYPE_CARD,
                savedCard.getId(),
                AuditOutcome.SUCCESS,
                correlationId,
                "applicationId=" + application.getId()
                        + ", cardType=" + savedCard.getCardType()
                        + ", maskedCardNumber=" + maskedCardNumber
                        + ", status=" + savedCard.getStatus()
        );
        String email = (customer.getUser() != null) ? customer.getUser().getEmail() : customer.getEmail();
        eventPublisher.publishEvent(new NotificationEvent(
                email,
                new UserNotification(
                        "CARD_ISSUED",
                        "Credit Card Issued",
                        "Your " + savedCard.getCardType() + " card (" + maskedCardNumber + ") is ready for PIN activation.",
                        application.getId(),
                        savedCard.getId(),
                        savedCard.getStatus().name(),
                        now
                )
        ));
        emailService.sendCardIssuedEmail(
                email,
                customer.getFirstName(),
                savedCard.getCardType().name(),
                maskedCardNumber,
                savedCard.getCreditLimit().toPlainString(),
                savedCard.getCurrency()
        );

        return new IssuedCardResponse(
                savedCard.getId(),
                application.getId(),
                savedCard.getCardType(),
                maskedCardNumber,
                rawCardNumber,
                temporaryPin,
                savedCard.getCreditLimit(),
                savedCard.getCurrency(),
                savedCard.getStatus(),
                now
        );
    }

    @Transactional(readOnly = true)
    public Optional<IssuedCardResponse> getMaskedIssuedCardForApplication(UUID applicationId) {
        return creditCardRepository.findByApplicationId(applicationId)
                .map(card -> new IssuedCardResponse(
                        card.getId(),
                        applicationId,
                        card.getCardType(),
                        card.getMaskedCardNumber(),
                        null,
                        null,
                        card.getCreditLimit(),
                        card.getCurrency(),
                        card.getStatus(),
                        card.getIssuedAt()
                ));
    }

    public CardResponse toCardResponse(CreditCard card) {
        boolean pinLocked = pinCredentialRepository.findByCardId(card.getId())
                .map(cred -> cred.getLockedUntil() != null && cred.getLockedUntil().isAfter(Instant.now()))
                .orElse(false);

        return new CardResponse(
                card.getId(),
                card.getApplication().getId(),
                card.getCardType(),
                card.getMaskedCardNumber(),
                card.getLastFour(),
                card.getCreditLimit(),
                card.getCurrency(),
                card.getStatus(),
                card.getIssuedAt(),
                card.getActivatedAt(),
                pinLocked
        );
    }

    private String generateUniqueCardNumber() {
        for (int attempt = 0; attempt < MAX_CARD_NUMBER_RETRIES; attempt++) {
            String candidate = cardNumberGenerator.generateCardNumber();
            String hash = TokenHashUtils.sha256Hex(candidate);
            if (!creditCardRepository.existsByCardNumberHash(hash)) {
                return candidate;
            }
        }
        throw new ConflictException("Unable to generate a unique simulated card number. Please retry.");
    }
}
