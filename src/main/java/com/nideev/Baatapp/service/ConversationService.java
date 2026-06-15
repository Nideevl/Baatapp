package com.nideev.Baatapp.service;

import com.nideev.Baatapp.dto.ConversationDto;
import com.nideev.Baatapp.entity.Conversation;
import com.nideev.Baatapp.entity.User;
import com.nideev.Baatapp.repository.ConversationRepository;
import com.nideev.Baatapp.repository.MessageRepository;
import com.nideev.Baatapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;
    private final MessageRepository messageRepository;

    public ConversationService(ConversationRepository conversationRepository,
                               UserRepository userRepository,
                               MessageRepository messageRepository) {
        this.conversationRepository = conversationRepository;
        this.userRepository = userRepository;
        this.messageRepository = messageRepository;
    }

    // For creating Direct Messages (auto-named, can't duplicate)
    @Transactional
    public ConversationDto createDirectMessage(String currentUsername, String otherUsername) {
        // Check if DM already exists
        Conversation existing = conversationRepository.findOneToOneConversation(currentUsername, otherUsername);
        if (existing != null) {
            return mapToDto(existing);
        }

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        User otherUser = userRepository.findByUsername(otherUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Conversation conversation = Conversation.builder()
                .name(null)  // No name for DMs
                .members(List.of(currentUser, otherUser))
                .isGroup(false)
                .build();

        conversationRepository.save(conversation);
        return mapToDto(conversation);
    }

    // For creating Groups (custom name, can duplicate with same members)
    @Transactional
    public ConversationDto createGroup(String name, String creatorUsername, List<String> memberUsernames) {
        User creator = userRepository.findByUsername(creatorUsername)
                .orElseThrow(() -> new IllegalArgumentException("Creator not found"));

        List<User> members = userRepository.findAll().stream()
                .filter(u -> memberUsernames.contains(u.getUsername()) || u.getUsername().equals(creatorUsername))
                .collect(Collectors.toList());

        Conversation conversation = Conversation.builder()
                .name(name)
                .members(members)
                .isGroup(true)
                .build();

        conversationRepository.save(conversation);
        return mapToDto(conversation);
    }

    public List<ConversationDto> getUserConversations(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return conversationRepository.findByUserId(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ConversationDto getConversationById(Long conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));
        return mapToDto(conversation);
    }

    private ConversationDto mapToDto(Conversation conversation) {
        return ConversationDto.builder()
                .id(conversation.getId())
                .name(conversation.getName())
                .createdAt(conversation.getCreatedAt())
                .isGroup(conversation.isGroup())
                .memberUsernames(conversation.getMembers().stream()
                        .map(User::getUsername)
                        .collect(Collectors.toList()))
                .messages(messageRepository.findByConversationIdOrderBySentAtAsc(conversation.getId()).stream()
                        .map(msg -> com.nideev.Baatapp.dto.ChatMessage.builder()
                                .id(msg.getId())
                                .conversationId(msg.getConversation().getId())
                                .senderUsername(msg.getSender().getUsername())
                                .content(msg.getContent())
                                .sentAt(msg.getSentAt())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }
}