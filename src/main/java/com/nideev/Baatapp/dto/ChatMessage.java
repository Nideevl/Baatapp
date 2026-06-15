// ChatMessage.java (add status field)
package com.nideev.Baatapp.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    private Long id;
    private Long conversationId;
    private String senderUsername;
    private String content;
    private LocalDateTime sentAt;
    private String type;
    private MessageStatus status;

    public enum MessageStatus {
        SENDING, SENT, DELIVERED, SEEN, FAILED
    }
}