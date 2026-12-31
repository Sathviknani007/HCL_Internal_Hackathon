package com.hackathon.backend.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * Generates simulated, test-only 16-digit card numbers using the reserved
 * non-payment BIN prefix {@code 999900} plus a Luhn check digit, and
 * cryptographically random 4-digit temporary PIN strings preserving leading zeroes.
 */
@Component
public class SimulatedCardNumberGenerator {

    private static final String TEST_BIN_PREFIX = "999900";
    private static final int TOTAL_DIGITS = 16;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public String generateCardNumber() {
        StringBuilder sb = new StringBuilder(TOTAL_DIGITS);
        sb.append(TEST_BIN_PREFIX);
        while (sb.length() < TOTAL_DIGITS - 1) {
            sb.append(SECURE_RANDOM.nextInt(10));
        }
        sb.append(computeLuhnCheckDigit(sb.toString()));
        return sb.toString();
    }

    public String generateTemporaryPin() {
        int pin = SECURE_RANDOM.nextInt(10000);
        return String.format("%04d", pin);
    }

    public static String normalizeCardNumber(String cardNumber) {
        if (cardNumber == null) {
            return "";
        }
        return cardNumber.replaceAll("[\\s-]+", "");
    }

    public static String maskCardNumber(String cardNumber) {
        String normalized = normalizeCardNumber(cardNumber);
        if (normalized.length() < 4) {
            return "**** **** **** ****";
        }
        String lastFour = normalized.substring(normalized.length() - 4);
        return "**** **** **** " + lastFour;
    }

    public static String extractLastFour(String cardNumber) {
        String normalized = normalizeCardNumber(cardNumber);
        return normalized.substring(normalized.length() - 4);
    }

    private int computeLuhnCheckDigit(String partial) {
        int sum = 0;
        boolean doubleDigit = true;
        for (int i = partial.length() - 1; i >= 0; i--) {
            int d = partial.charAt(i) - '0';
            if (doubleDigit) {
                d *= 2;
                if (d > 9) {
                    d -= 9;
                }
            }
            sum += d;
            doubleDigit = !doubleDigit;
        }
        return (10 - (sum % 10)) % 10;
    }
}
