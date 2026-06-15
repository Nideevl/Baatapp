package com.nideev.Baatapp.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationDto {
    private Long id;
    private String name;
    private LocalDateTime createdAt;
    private List<String> memberUsernames;
    private List<ChatMessage> messages;
    private boolean isGroup;
}