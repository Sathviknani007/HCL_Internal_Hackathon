package com.hackathon.backend.entity;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public enum ApplicationStatus {
    SUBMITTED,
    UNDER_REVIEW,
    CREDIT_SCORE_CALCULATED,
    APPROVED,
    ADDITIONAL_DOCUMENTS_REQUIRED,
    REJECTED;

    private static final Map<ApplicationStatus, Set<ApplicationStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(ApplicationStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(SUBMITTED, EnumSet.of(UNDER_REVIEW));
        ALLOWED_TRANSITIONS.put(UNDER_REVIEW, EnumSet.of(CREDIT_SCORE_CALCULATED));
        ALLOWED_TRANSITIONS.put(CREDIT_SCORE_CALCULATED, EnumSet.of(APPROVED, ADDITIONAL_DOCUMENTS_REQUIRED, REJECTED));
        ALLOWED_TRANSITIONS.put(APPROVED, EnumSet.noneOf(ApplicationStatus.class));
        ALLOWED_TRANSITIONS.put(ADDITIONAL_DOCUMENTS_REQUIRED, EnumSet.noneOf(ApplicationStatus.class));
        ALLOWED_TRANSITIONS.put(REJECTED, EnumSet.noneOf(ApplicationStatus.class));
    }

    public boolean canTransitionTo(ApplicationStatus target) {
        if (target == null) {
            return false;
        }
        return ALLOWED_TRANSITIONS.getOrDefault(this, Set.of()).contains(target);
    }
}
