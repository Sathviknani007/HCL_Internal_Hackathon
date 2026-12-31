package com.hackathon.backend.security;

import com.hackathon.backend.util.AppConstants;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Principal;

/**
 * Authenticates STOMP CONNECT frames using the existing JWT infrastructure and
 * blocks subscriptions to other users' private notification queues.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {

    private static final String ALLOWED_PRIVATE_QUEUE = "/user/queue/notifications";

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            authenticateConnect(accessor);
        } else if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            authorizeSubscribe(accessor);
        }
        return message;
    }

    private void authenticateConnect(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader(AppConstants.AUTHORIZATION_HEADER);
        if (authHeader == null || !authHeader.startsWith(AppConstants.BEARER_PREFIX)) {
            throw new AccessDeniedException("Missing Bearer token for WebSocket connection");
        }

        String token = authHeader.substring(AppConstants.BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            throw new AccessDeniedException("Empty Bearer token for WebSocket connection");
        }

        try {
            String subject = jwtService.extractSubject(token);
            UserDetails userDetails = userDetailsService.loadUserByUsername(subject);
            if (!jwtService.isAccessTokenValid(token, userDetails.getUsername())) {
                throw new AccessDeniedException("Invalid or expired WebSocket JWT");
            }
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities()
            );
            accessor.setUser(authentication);
            log.debug("Authenticated WebSocket STOMP session for user");
        } catch (AccessDeniedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AccessDeniedException("WebSocket JWT authentication failed");
        }
    }

    private void authorizeSubscribe(StompHeaderAccessor accessor) {
        Principal principal = accessor.getUser();
        if (principal == null) {
            throw new AccessDeniedException("Unauthenticated WebSocket subscription rejected");
        }
        String destination = accessor.getDestination();
        if (destination == null || destination.isBlank()) {
            throw new AccessDeniedException("Subscription destination is required");
        }
        // Only allow subscribing to the caller's own private queue (no /user/{other}/... spoofing).
        if (destination.startsWith("/user/") && !ALLOWED_PRIVATE_QUEUE.equals(destination)) {
            throw new AccessDeniedException("Subscription to another user's private destination is forbidden");
        }
    }
}
