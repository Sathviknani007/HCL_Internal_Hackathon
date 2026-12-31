package com.hackathon.backend.util;

public final class AppConstants {

    public static final String API_V1_PREFIX = "/api/v1";
    public static final String AUTH_BASE_PATH = API_V1_PREFIX + "/auth";
    public static final String AUTHORIZATION_HEADER = "Authorization";
    public static final String BEARER_PREFIX = "Bearer ";
    public static final String RATE_LIMIT_KEY_PREFIX = "rate_limit:";
    public static final String DEFAULT_ROLE_PREFIX = "ROLE_";

    private AppConstants() {
        // Utility class
    }
}
