package com.nideev.Baatapp.controller;

import com.nideev.Baatapp.service.PresenceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/presence")
public class PresenceController {

    private final PresenceService presenceService;

    public PresenceController(PresenceService presenceService) {
        this.presenceService = presenceService;
    }

    /**
     * Heartbeat endpoint
     * Client calls this every 15 seconds to refresh the 30-second TTL
     * This ensures that as long as the user is active, they stay marked as online
     */
    @PostMapping("/heartbeat")
    public ResponseEntity<String> sendHeartbeat(Authentication authentication) {
        String username = authentication.getName();
        presenceService.refreshPresence(username);
        return ResponseEntity.ok("Heartbeat received for: " + username);
    }

    /**
     * Check if user is online
     */
    @PostMapping("/check")
    public ResponseEntity<Boolean> checkUserOnline(Authentication authentication) {
        String username = authentication.getName();
        boolean isOnline = presenceService.isOnline(username);
        return ResponseEntity.ok(isOnline);
    }
}