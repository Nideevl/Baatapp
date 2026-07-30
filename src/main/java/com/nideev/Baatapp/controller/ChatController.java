package com.nideev.Baatapp.controller;

import com.nideev.Baatapp.dto.ChatMessage;
import com.nideev.Baatapp.service.MessageService;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    private final MessageService messageService;
    private final RabbitTemplate rabbitTemplate;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(MessageService messageService, RabbitTemplate rabbitTemplate, SimpMessagingTemplate messagingTemplate) {
        this.messageService = messageService;
        this.rabbitTemplate = rabbitTemplate;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat/{conversationId}")
    public void sendMessage(
            @DestinationVariable Long conversationId,
            @Payload ChatMessage message,
            SimpMessageHeaderAccessor headerAccessor) {

        String senderUsername = (String) headerAccessor.getSessionAttributes().get("username");
        if (senderUsername == null) {
            senderUsername = message.getSenderUsername();
        }

        ChatMessage savedMessage = messageService.saveMessage(conversationId, senderUsername, message.getContent());
        savedMessage.setType("CHAT");

        // Publish to RabbitMQ topic so all instances receive it
        String destination = "/topic/conversation/" + conversationId;
        messagingTemplate.convertAndSend(destination, savedMessage);
    }
}