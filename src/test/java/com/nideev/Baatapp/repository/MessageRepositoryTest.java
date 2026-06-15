package com.nideev.Baatapp.repository;

import com.nideev.Baatapp.entity.Conversation;
import com.nideev.Baatapp.entity.Message;
import com.nideev.Baatapp.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class MessageRepositoryTest {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    private Message message;
    private Conversation conversation;
    private User user;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .username("testuser")
                .email("test@example.com")
                .password("password")
                .build();
        userRepository.save(user);

        conversation = Conversation.builder()
                .name("Test Conversation")
                .build();
        conversationRepository.save(conversation);

        message = Message.builder()
                .content("Test message")
                .sender(user)
                .conversation(conversation)
                .build();
        messageRepository.save(message);
    }

    @Test
    void testFindByConversationId() {
        List<Message> messages = messageRepository.findByConversationIdOrderBySentAtDesc(conversation.getId());

        assertNotNull(messages);
        assertEquals(1, messages.size());
        assertEquals("Test message", messages.get(0).getContent());
    }

    @Test
    void testMessageSaved() {
        assertNotNull(message.getId());
        assertNotNull(message.getSentAt());
    }
}