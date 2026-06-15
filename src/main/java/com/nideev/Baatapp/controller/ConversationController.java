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

    @PostMapping
    public ResponseEntity<ConversationDto> createConversation(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        String name = (String) request.get("name");
        @SuppressWarnings("unchecked")
        List<String> members = (List<String>) request.get("members");
        String creatorUsername = authentication.getName();

        ConversationDto conversation = conversationService.createConversation(name, creatorUsername, members);
        return ResponseEntity.status(HttpStatus.CREATED).body(conversation);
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
}