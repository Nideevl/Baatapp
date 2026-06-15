package com.nideev.Baatapp.controller;

import com.nideev.Baatapp.dto.ConversationDto;
import com.nideev.Baatapp.service.ConversationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    @GetMapping
    public ResponseEntity<List<ConversationDto>> getUserConversations(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(conversationService.getUserConversations(username));
    }

    @GetMapping("/{conversationId}")
    public ResponseEntity<ConversationDto> getConversation(@PathVariable Long conversationId) {
        return ResponseEntity.ok(conversationService.getConversationById(conversationId));
    }

    @PostMapping("/dm")
    public ResponseEntity<?> createDirectMessage(@RequestBody Map<String, String> request, Authentication authentication) {
        String currentUsername = authentication.getName();
        String otherUsername = request.get("otherUsername");

        System.out.println("Current user: " + currentUsername);
        System.out.println("Other user: " + otherUsername);

        ConversationDto conversation = conversationService.createDirectMessage(currentUsername, otherUsername);
        return ResponseEntity.ok(conversation);
    }

    @PostMapping("/group")
    public ResponseEntity<?> createGroup(@RequestBody Map<String, Object> request, Authentication authentication) {
        String currentUsername = authentication.getName();
        String name = (String) request.get("name");
        List<String> members = (List<String>) request.get("members");
        ConversationDto conversation = conversationService.createGroup(name, currentUsername, members);
        return ResponseEntity.ok(conversation);
    }
}