package com.nideev.Baatapp.event;

import com.nideev.Baatapp.config.RabbitMQConfig;
import com.nideev.Baatapp.dto.ChatMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class MessagePublisher {

    private final RabbitTemplate rabbitTemplate;

    public MessagePublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishMessage(ChatMessage message) {
        MessageEvent event = MessageEvent.builder()
                .id(message.getId())
                .conversationId(message.getConversationId())
                .senderUsername(message.getSenderUsername())
                .content(message.getContent())
                .sentAt(message.getSentAt())
                .type("CHAT")
                .build();

        String routingKey = "chat.message." + message.getConversationId();
        rabbitTemplate.convertAndSend(RabbitMQConfig.CHAT_EXCHANGE, routingKey, event);
    }
}