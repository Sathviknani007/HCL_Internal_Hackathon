package com.hackathon.backend.validation;

import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Set;

/**
 * Deterministic credit score calculator implementing provisional Phase 1 rules.
 *
 * <p>Provisional precedence (pending official team confirmation):
 * <ol>
 *   <li>Reuse an existing valid credit score ({@code 50, 150, 300, 500}) if available.</li>
 *   <li>If {@code existingCreditCardCount >= 2}, assign {@code 300}.</li>
 *   <li>Else if {@code annualSalary > 200,000}, assign {@code 500}.</li>
 *   <li>Else if {@code 50,000 <= annualSalary <= 200,000}, assign {@code 150}.</li>
 *   <li>Else ({@code 0 <= annualSalary < 50,000}), assign {@code 50}.</li>
 * </ol>
 */
@Component
public class CreditScoreCalculator {

    public static final String RULE_VERSION = "1.0-PROVISIONAL";

    public static final int SCORE_LOW = 50;
    public static final int SCORE_MID = 150;
    public static final int SCORE_EXISTING_CARDS = 300;
    public static final int SCORE_HIGH = 500;

    public static final Set<Integer> SUPPORTED_SCORES = Set.of(
            SCORE_LOW, SCORE_MID, SCORE_EXISTING_CARDS, SCORE_HIGH
    );

    public static final BigDecimal LOW_SALARY_THRESHOLD = new BigDecimal("50000");
    public static final BigDecimal HIGH_SALARY_THRESHOLD = new BigDecimal("200000");
    public static final int EXISTING_CARD_THRESHOLD = 2;

    public CalculationResult evaluate(BigDecimal annualSalary, Integer existingCreditCardCount, Integer existingScore) {
        if (annualSalary == null) {
            throw new BadRequestException("Annual salary must not be null for credit assessment");
        }
        if (annualSalary.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Annual salary must not be negative");
        }
        if (existingCreditCardCount == null) {
            throw new BadRequestException("Existing credit card count must not be null for credit assessment");
        }
        if (existingCreditCardCount < 0) {
            throw new BadRequestException("Existing credit card count must not be negative");
        }

        if (existingScore != null) {
            if (!SUPPORTED_SCORES.contains(existingScore)) {
                throw new BadRequestException(
                        "Unsupported existing credit score value: " + existingScore
                                + ". Supported business values are 50, 150, 300, and 500."
                );
            }
            return new CalculationResult(
                    existingScore,
                    CreditScoreSource.EXISTING_RETRIEVED,
                    CreditScoreReason.EXISTING_VALID_SCORE_REUSED,
                    RULE_VERSION
            );
        }

        if (existingCreditCardCount >= EXISTING_CARD_THRESHOLD) {
            return new CalculationResult(
                    SCORE_EXISTING_CARDS,
                    CreditScoreSource.CALCULATED,
                    CreditScoreReason.TWO_OR_MORE_EXISTING_CARDS,
                    RULE_VERSION
            );
        }

        if (annualSalary.compareTo(HIGH_SALARY_THRESHOLD) > 0) {
            return new CalculationResult(
                    SCORE_HIGH,
                    CreditScoreSource.CALCULATED,
                    CreditScoreReason.ANNUAL_SALARY_ABOVE_200000,
                    RULE_VERSION
            );
        }

        if (annualSalary.compareTo(LOW_SALARY_THRESHOLD) >= 0) {
            return new CalculationResult(
                    SCORE_MID,
                    CreditScoreSource.CALCULATED,
                    CreditScoreReason.ANNUAL_SALARY_BETWEEN_50000_AND_200000,
                    RULE_VERSION
            );
        }

        return new CalculationResult(
                SCORE_LOW,
                CreditScoreSource.CALCULATED,
                CreditScoreReason.ANNUAL_SALARY_BELOW_50000,
                RULE_VERSION
        );
    }

    public record CalculationResult(
            int score,
            CreditScoreSource source,
            CreditScoreReason reason,
            String ruleVersion
    ) {
    }
}
