package com.hackathon.backend.service;

import com.hackathon.backend.dto.notification.UserNotification;

/**
 * Lightweight Spring application event published inside business transactions
 * and dispatched via WebSocket only AFTER successful database commit.
 */
public record NotificationEvent(
        String userEmail,
        UserNotification notification
) {
}
