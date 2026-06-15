package com.nideev.Baatapp.dto;

import com.nideev.Baatapp.entity.FriendRequest.RequestStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class FriendRequestDto {
    private Long id;
    private String requesterUsername;
    private String receiverUsername;
    private RequestStatus status;
    private LocalDateTime createdAt;
}