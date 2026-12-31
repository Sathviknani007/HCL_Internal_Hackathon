package com.hackathon.backend.util;

public final class DataMaskingUtils {

    private DataMaskingUtils() {
        // Utility class
    }

    public static String maskIdentityDocumentNumber(String documentNumber) {
        if (documentNumber == null || documentNumber.isBlank()) {
            return "****";
        }
        String trimmed = documentNumber.trim();
        int len = trimmed.length();
        if (len <= 4) {
            return "*".repeat(len);
        }
        int visibleCount = 4;
        return "*".repeat(len - visibleCount) + trimmed.substring(len - visibleCount);
    }

    public static String normalizeIdentityDocumentKey(String documentType, String documentNumber) {
        if (documentType == null || documentNumber == null || documentNumber.isBlank()) {
            throw new IllegalArgumentException("Identity document type and number must not be blank");
        }
        return documentType.trim().toUpperCase() + ":" + documentNumber.trim().replaceAll("\\s+", "").toUpperCase();
    }
}
