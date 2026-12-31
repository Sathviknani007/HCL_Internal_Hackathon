package com.hackathon.backend.validation;

import com.hackathon.backend.entity.CreditScoreReason;
import com.hackathon.backend.entity.CreditScoreSource;
import com.hackathon.backend.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CreditScoreCalculatorTest {

    private final CreditScoreCalculator calculator = new CreditScoreCalculator();

    @ParameterizedTest(name = "salary={0}, cards={1}, existing={2} => expected={3}")
    @CsvSource({
            "0,         0, ,    50,  CALCULATED,         ANNUAL_SALARY_BELOW_50000",
            "49999.99,  0, ,    50,  CALCULATED,         ANNUAL_SALARY_BELOW_50000",
            "50000,     0, ,    150, CALCULATED,         ANNUAL_SALARY_BETWEEN_50000_AND_200000",
            "50000.01,  1, ,    150, CALCULATED,         ANNUAL_SALARY_BETWEEN_50000_AND_200000",
            "100000,    1, ,    150, CALCULATED,         ANNUAL_SALARY_BETWEEN_50000_AND_200000",
            "199999.99, 0, ,    150, CALCULATED,         ANNUAL_SALARY_BETWEEN_50000_AND_200000",
            "200000,    1, ,    150, CALCULATED,         ANNUAL_SALARY_BETWEEN_50000_AND_200000",
            "200000.01, 0, ,    500, CALCULATED,         ANNUAL_SALARY_ABOVE_200000",
            "250000,    1, ,    500, CALCULATED,         ANNUAL_SALARY_ABOVE_200000",
            "250000,    2, ,    300, CALCULATED,         TWO_OR_MORE_EXISTING_CARDS",
            "100000,    2, ,    300, CALCULATED,         TWO_OR_MORE_EXISTING_CARDS",
            "25000,     2, ,    300, CALCULATED,         TWO_OR_MORE_EXISTING_CARDS",
            "250000,    3, ,    300, CALCULATED,         TWO_OR_MORE_EXISTING_CARDS",
            "250000,    0, 150, 150, EXISTING_RETRIEVED, EXISTING_VALID_SCORE_REUSED",
            "25000,     0, 500, 500, EXISTING_RETRIEVED, EXISTING_VALID_SCORE_REUSED",
            "250000,    3, 50,  50,  EXISTING_RETRIEVED, EXISTING_VALID_SCORE_REUSED"
    })
    void evaluateShouldSatisfyAllBoundaryAndPrecedenceCases(
            BigDecimal salary,
            int existingCards,
            Integer existingScore,
            int expectedScore,
            CreditScoreSource expectedSource,
            CreditScoreReason expectedReason
    ) {
        CreditScoreCalculator.CalculationResult result = calculator.evaluate(salary, existingCards, existingScore);

        assertEquals(expectedScore, result.score());
        assertEquals(expectedSource, result.source());
        assertEquals(expectedReason, result.reason());
        assertEquals(CreditScoreCalculator.RULE_VERSION, result.ruleVersion());
    }

    @Test
    void evaluateShouldRejectNullAndNegativeInputs() {
        assertThrows(BadRequestException.class, () -> calculator.evaluate(null, 0, null));
        assertThrows(BadRequestException.class, () -> calculator.evaluate(new BigDecimal("-0.01"), 0, null));
        assertThrows(BadRequestException.class, () -> calculator.evaluate(new BigDecimal("10000"), null, null));
        assertThrows(BadRequestException.class, () -> calculator.evaluate(new BigDecimal("10000"), -1, null));
    }

    @Test
    void evaluateShouldRejectUnsupportedExistingScore() {
        assertThrows(BadRequestException.class, () -> calculator.evaluate(new BigDecimal("100000"), 1, 250));
        assertThrows(BadRequestException.class, () -> calculator.evaluate(new BigDecimal("100000"), 1, 750));
    }
}
