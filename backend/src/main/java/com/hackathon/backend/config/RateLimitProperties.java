package com.hackathon.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.rate-limit")
public record RateLimitProperties(
        boolean enabled,
        int requestsPerWindow,
        int windowSeconds,
        int authRequestsPerWindow,
        int authWindowSeconds
) {
}
