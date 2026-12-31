package com.hackathon.backend.service;

import com.hackathon.backend.util.AppConstants;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Slf4j
@Service
@RequiredArgsConstructor
public class RateLimiterService {

    private static final DefaultRedisScript<Long> INCREMENT_SCRIPT = new DefaultRedisScript<>(
            "local current = redis.call('INCR', KEYS[1]) " +
                    "if current == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end " +
                    "return current",
            Long.class
    );

    private final StringRedisTemplate stringRedisTemplate;

    public RateLimitResult tryConsume(String key, int maxRequests, int windowSeconds) {
        String redisKey = AppConstants.RATE_LIMIT_KEY_PREFIX + key;
        try {
            Long current = stringRedisTemplate.execute(
                    INCREMENT_SCRIPT,
                    Collections.singletonList(redisKey),
                    String.valueOf(windowSeconds)
            );
            long count = current != null ? current : 1L;
            boolean allowed = count <= maxRequests;
            long remaining = Math.max(0L, maxRequests - count);
            return new RateLimitResult(allowed, maxRequests, remaining, windowSeconds);
        } catch (Exception ex) {
            log.warn("Redis rate limiter unavailable, allowing request for key {}: {}", key, ex.getMessage());
            return new RateLimitResult(true, maxRequests, maxRequests, windowSeconds);
        }
    }

    public record RateLimitResult(boolean allowed, int limit, long remaining, int retryAfterSeconds) {
    }
}
