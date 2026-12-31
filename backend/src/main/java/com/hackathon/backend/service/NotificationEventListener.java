package com.hackathon.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private static final String USER_NOTIFICATION_DESTINATION = "/queue/notifications";

    private final SimpMessagingTemplate messagingTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void handleNotification(NotificationEvent event) {
        if (event == null || event.userEmail() == null || event.userEmail().isBlank()) {
            return;
        }
        try {
            messagingTemplate.convertAndSendToUser(
                    event.userEmail(),
                    USER_NOTIFICATION_DESTINATION,
                    event.notification()
            );
            log.debug("WS notification dispatched type={} status={}",
                    event.notification().type(), event.notification().status());
        } catch (Exception ex) {
            // Notification failures must never break committed core business transactions.
            log.warn("Failed to deliver WebSocket notification type={}: {}",
                    event.notification().type(), ex.getMessage());
        }
    }
}
