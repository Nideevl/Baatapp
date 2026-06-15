package com.nideev.Baatapp.event;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class MessageConsumer {

    private final SimpMessagingTemplate messagingTemplate;

    public MessageConsumer(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @RabbitListener(queues = "chat.queue")
    public void consumeMessage(MessageEvent event) {
        String destination = "/topic/conversation/" + event.getConversationId();
        messagingTemplate.convertAndSend(destination, event);
    }
}