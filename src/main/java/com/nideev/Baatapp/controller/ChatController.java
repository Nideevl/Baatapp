package com.nideev.Baatapp.controller;

import com.nideev.Baatapp.dto.ChatMessage;
import com.nideev.Baatapp.service.MessageService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    private final MessageService messageService;

    public ChatController(MessageService messageService) {
        this.messageService = messageService;
    }

    @MessageMapping("/chat/{conversationId}")
    @SendTo("/topic/conversation/{conversationId}")
    public ChatMessage sendMessage(
            @DestinationVariable Long conversationId,
            @Payload ChatMessage message,
            SimpMessageHeaderAccessor headerAccessor) {

        String senderUsername = (String) headerAccessor.getSessionAttributes().get("username");
        if (senderUsername == null) {
            senderUsername = message.getSenderUsername();
        }

        ChatMessage savedMessage = messageService.saveMessage(conversationId, senderUsername, message.getContent());
        savedMessage.setType("CHAT");
        return savedMessage;  // This goes directly to /topic/conversation/{conversationId}
    }
}