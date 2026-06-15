package com.nideev.Baatapp.service;

import com.nideev.Baatapp.dto.ChatMessage;
import com.nideev.Baatapp.entity.Conversation;
import com.nideev.Baatapp.entity.Message;
import com.nideev.Baatapp.event.MessagePublisher;
import com.nideev.Baatapp.entity.User;
import com.nideev.Baatapp.repository.ConversationRepository;
import com.nideev.Baatapp.repository.MessageRepository;
import com.nideev.Baatapp.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ConversationRepository conversationRepository;
    private final MessagePublisher messagePublisher;

    public MessageService(MessageRepository messageRepository, UserRepository userRepository, ConversationRepository conversationRepository, MessagePublisher messagePublisher) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.conversationRepository = conversationRepository;
        this.messagePublisher = messagePublisher;
    }

    public ChatMessage saveMessage(Long conversationId, String senderUsername, String content) {
        User sender = userRepository.findByUsername(senderUsername)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found"));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        Message message = Message.builder()
                .content(content)
                .sender(sender)
                .conversation(conversation)
                .build();

        messageRepository.save(message);

        ChatMessage chatMessage = ChatMessage.builder()
                .id(message.getId())
                .conversationId(message.getConversation().getId())
                .senderUsername(message.getSender().getUsername())
                .content(message.getContent())
                .sentAt(message.getSentAt())
                .build();

       // messagePublisher.publishMessage(chatMessage);

        return chatMessage;
    }
}