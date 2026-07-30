package com.nideev.Baatapp.listener;

import com.nideev.Baatapp.service.PresenceService;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
public class WebSocketPresenceListener {

    private final PresenceService presenceService;
    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketPresenceListener(PresenceService presenceService, SimpMessagingTemplate messagingTemplate) {
        this.presenceService = presenceService;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Triggered when user connects via WebSocket
     * Marks user as online with 30-second TTL
     */
    @EventListener
    public void handleWebSocketConnect(SessionConnectEvent event) {
        String username = extractUsername(event);
        if (username != null) {
            presenceService.markOnline(username);
            System.out.println("✓ User online: " + username);

            // Optionally broadcast to others that user came online
            messagingTemplate.convertAndSend("/topic/presence",
                    "{'user': '" + username + "', 'status': 'online'}");
        }
    }

    /**
     * Triggered when user disconnects via WebSocket
     * Immediately removes user from online list
     */
    @EventListener
    public void handleWebSocketDisconnect(SessionDisconnectEvent event) {
        String username = extractUsername(event);
        if (username != null) {
            presenceService.markOffline(username);
            System.out.println("✗ User offline: " + username);

            // Optionally broadcast to others that user went offline
            messagingTemplate.convertAndSend("/topic/presence",
                    "{'user': '" + username + "', 'status': 'offline'}");
        }
    }

    /**
     * Extract username from WebSocket session attributes
     */
    private String extractUsername(Object event) {
        if (event instanceof SessionConnectEvent) {
            SessionConnectEvent connectEvent = (SessionConnectEvent) event;
            return (String) connectEvent.getMessage().getHeaders().get("username");
        } else if (event instanceof SessionDisconnectEvent) {
            SessionDisconnectEvent disconnectEvent = (SessionDisconnectEvent) event;
            return (String) disconnectEvent.getMessage().getHeaders().get("username");
        }
        return null;
    }
}