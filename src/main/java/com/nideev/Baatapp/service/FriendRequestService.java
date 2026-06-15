package com.nideev.Baatapp.service;

import com.nideev.Baatapp.dto.FriendRequestDto;
import com.nideev.Baatapp.dto.UserDto;
import com.nideev.Baatapp.entity.FriendRequest;
import com.nideev.Baatapp.entity.User;
import com.nideev.Baatapp.repository.FriendRequestRepository;
import com.nideev.Baatapp.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FriendRequestService {

    private final FriendRequestRepository friendRequestRepository;
    private final UserRepository userRepository;
    private final ConversationService conversationService;

    public FriendRequestService(UserRepository userRepository, ConversationService conversationService, FriendRequestRepository friendRequestRepository) {
        this.userRepository = userRepository;
        this.conversationService = conversationService;
        this.friendRequestRepository = friendRequestRepository;
    }

    @Transactional
    public void sendFriendRequest(String requesterUsername, String receiverUsername) {
        if (requesterUsername.equals(receiverUsername)) {
            throw new IllegalArgumentException("Cannot send friend request to yourself");
        }

        User requester = userRepository.findByUsername(requesterUsername)
                .orElseThrow(() -> new IllegalArgumentException("Requester not found"));
        User receiver = userRepository.findByUsername(receiverUsername)
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found"));

        // Check for existing PENDING request (either direction)
        Optional<FriendRequest> existingPending = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(requester, receiver, FriendRequest.RequestStatus.PENDING);
        if (existingPending.isPresent()) {
            throw new IllegalStateException("Friend request already pending");
        }

        Optional<FriendRequest> existingPendingReverse = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(receiver, requester, FriendRequest.RequestStatus.PENDING);
        if (existingPendingReverse.isPresent()) {
            throw new IllegalStateException("Friend request already pending from this user");
        }

// Check for REJECTED request with cooldown (1 day)
        Optional<FriendRequest> existingRejected = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(requester, receiver, FriendRequest.RequestStatus.REJECTED);

        if (existingRejected.isPresent()) {
            FriendRequest rejectedRequest = existingRejected.get();
            LocalDateTime rejectedAt = rejectedRequest.getUpdatedAt();
            LocalDateTime cooldownEnd = rejectedAt.plusDays(1);

            if (LocalDateTime.now().isBefore(cooldownEnd)) {
                long hoursLeft = java.time.temporal.ChronoUnit.HOURS.between(LocalDateTime.now(), cooldownEnd);
                long minutesLeft = java.time.temporal.ChronoUnit.MINUTES.between(LocalDateTime.now(), cooldownEnd) % 60;

                String timeMessage;
                if (hoursLeft > 0) {
                    timeMessage = hoursLeft + " hour" + (hoursLeft > 1 ? "s" : "");
                } else {
                    timeMessage = minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                }

                throw new IllegalStateException("You can send another request in " + timeMessage);
            }
            // Cooldown passed - delete the old rejected request
            friendRequestRepository.delete(rejectedRequest);
        }

// Also check if receiver had rejected the requester previously
        Optional<FriendRequest> receiverRejected = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(receiver, requester, FriendRequest.RequestStatus.REJECTED);

        if (receiverRejected.isPresent()) {
            FriendRequest rejectedRequest = receiverRejected.get();
            LocalDateTime rejectedAt = rejectedRequest.getUpdatedAt();
            LocalDateTime cooldownEnd = rejectedAt.plusDays(1);

            if (LocalDateTime.now().isBefore(cooldownEnd)) {
                long hoursLeft = java.time.temporal.ChronoUnit.HOURS.between(LocalDateTime.now(), cooldownEnd);
                long minutesLeft = java.time.temporal.ChronoUnit.MINUTES.between(LocalDateTime.now(), cooldownEnd) % 60;

                String timeMessage;
                if (hoursLeft > 0) {
                    timeMessage = hoursLeft + " hour" + (hoursLeft > 1 ? "s" : "");
                } else {
                    timeMessage = minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                }

                throw new IllegalStateException("This user cannot receive requests for " + timeMessage);
            }
            friendRequestRepository.delete(rejectedRequest);
        }
        // Create new request
        FriendRequest request = FriendRequest.builder()
                .requester(requester)
                .receiver(receiver)
                .status(FriendRequest.RequestStatus.PENDING)
                .build();

        friendRequestRepository.save(request);
    }

    @Transactional
    public void acceptFriendRequest(Long requestId) {
        FriendRequest request = friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Friend request not found"));
        request.setStatus(FriendRequest.RequestStatus.ACCEPTED);
        friendRequestRepository.save(request);

        User requester = request.getRequester();
        User receiver = request.getReceiver();

        conversationService.createDirectMessage(requester.getUsername(), receiver.getUsername());

    }

// Add this method to FriendRequestService.java

    @Transactional
    public void rejectFriendRequest(Long requestId) {
        FriendRequest request = friendRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Friend request not found"));

        if (request.getStatus() != FriendRequest.RequestStatus.PENDING) {
            throw new IllegalStateException("Friend request has already been " + request.getStatus().toString().toLowerCase());
        }

        request.setStatus(FriendRequest.RequestStatus.REJECTED);
        friendRequestRepository.save(request);
    }

    public Page<UserDto> searchConnectedUsers(String query, String currentUsername, Pageable pageable) {
        try {
            User currentUser = userRepository.findByUsername(currentUsername)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));

            // Get all accepted friends (both as requester and receiver)
            List<User> requesterFriends = friendRequestRepository.findAcceptedFriendsAsRequester(currentUser, FriendRequest.RequestStatus.ACCEPTED);
            List<User> receiverFriends = friendRequestRepository.findAcceptedFriendsAsReceiver(currentUser, FriendRequest.RequestStatus.ACCEPTED);

            // Combine and remove duplicates
            List<User> allFriends = new ArrayList<>();
            allFriends.addAll(requesterFriends);
            allFriends.addAll(receiverFriends);

            // Remove duplicates by ID
            allFriends = allFriends.stream()
                    .distinct()
                    .collect(Collectors.toList());

            // If no friends, return empty page
            if (allFriends.isEmpty()) {
                return new PageImpl<>(new ArrayList<>(), pageable, 0);
            }

            // Filter by query if provided
            if (query != null && !query.trim().isEmpty()) {
                String searchTerm = query.toLowerCase();
                allFriends = allFriends.stream()
                        .filter(user -> user.getUsername().toLowerCase().contains(searchTerm) ||
                                (user.getEmail() != null && user.getEmail().toLowerCase().contains(searchTerm)))
                        .collect(Collectors.toList());
            }

            // Apply pagination manually
            int start = (int) pageable.getOffset();
            int end = Math.min((start + pageable.getPageSize()), allFriends.size());

            if (start > allFriends.size()) {
                return new PageImpl<>(new ArrayList<>(), pageable, allFriends.size());
            }

            List<User> paginatedFriends = allFriends.subList(start, end);
            List<UserDto> friendDtos = paginatedFriends.stream()
                    .map(this::convertToDto)
                    .collect(Collectors.toList());

            return new PageImpl<>(friendDtos, pageable, allFriends.size());

        } catch (Exception e) {
            e.printStackTrace();
            return new PageImpl<>(new ArrayList<>(), pageable, 0);
        }
    }

    public List<FriendRequestDto> getPendingRequests(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return friendRequestRepository.findByReceiverAndStatus(user, FriendRequest.RequestStatus.PENDING)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Map<String, Object> checkCooldown(String currentUsername, String targetUsername) {
        Map<String, Object> response = new HashMap<>();
        response.put("hasCooldown", false);

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        User targetUser = userRepository.findByUsername(targetUsername)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Check if current user was rejected by target
        Optional<FriendRequest> rejectedByTarget = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(currentUser, targetUser, FriendRequest.RequestStatus.REJECTED);

        if (rejectedByTarget.isPresent()) {
            LocalDateTime rejectedAt = rejectedByTarget.get().getUpdatedAt();
            LocalDateTime cooldownEnd = rejectedAt.plusDays(1);

            if (LocalDateTime.now().isBefore(cooldownEnd)) {
                long hoursLeft = java.time.temporal.ChronoUnit.HOURS.between(LocalDateTime.now(), cooldownEnd);
                long minutesLeft = java.time.temporal.ChronoUnit.MINUTES.between(LocalDateTime.now(), cooldownEnd) % 60;

                String timeMessage;
                if (hoursLeft > 0) {
                    timeMessage = hoursLeft + " hour" + (hoursLeft > 1 ? "s" : "");
                    if (minutesLeft > 0) {
                        timeMessage += " and " + minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                    }
                } else {
                    timeMessage = minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                }

                response.put("hasCooldown", true);
                response.put("remainingTime", timeMessage);
                return response;
            }
        }

        // Check if target user was rejected by current user
        Optional<FriendRequest> currentRejectedTarget = friendRequestRepository
                .findByRequesterAndReceiverAndStatus(targetUser, currentUser, FriendRequest.RequestStatus.REJECTED);

        if (currentRejectedTarget.isPresent()) {
            LocalDateTime rejectedAt = currentRejectedTarget.get().getUpdatedAt();
            LocalDateTime cooldownEnd = rejectedAt.plusDays(1);

            if (LocalDateTime.now().isBefore(cooldownEnd)) {
                long hoursLeft = java.time.temporal.ChronoUnit.HOURS.between(LocalDateTime.now(), cooldownEnd);
                long minutesLeft = java.time.temporal.ChronoUnit.MINUTES.between(LocalDateTime.now(), cooldownEnd) % 60;

                String timeMessage;
                if (hoursLeft > 0) {
                    timeMessage = hoursLeft + " hour" + (hoursLeft > 1 ? "s" : "");
                    if (minutesLeft > 0) {
                        timeMessage += " and " + minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                    }
                } else {
                    timeMessage = minutesLeft + " minute" + (minutesLeft > 1 ? "s" : "");
                }

                response.put("hasCooldown", true);
                response.put("remainingTime", timeMessage);
                return response;
            }
        }

        return response;
    }

    private UserDto convertToDto(User user) {
        return UserDto.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .build();
    }

    private FriendRequestDto convertToDto(FriendRequest request) {
        return FriendRequestDto.builder()
                .id(request.getId())
                .requesterUsername(request.getRequester().getUsername())
                .receiverUsername(request.getReceiver().getUsername())
                .status(request.getStatus())
                .createdAt(request.getCreatedAt())
                .build();
    }
}