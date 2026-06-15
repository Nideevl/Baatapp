package com.nideev.Baatapp.controller;

import com.nideev.Baatapp.dto.UserDto;
import com.nideev.Baatapp.service.FriendRequestService;
import com.nideev.Baatapp.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    private final UserService userService;
    private final FriendRequestService friendRequestService;

    public UserController(UserService userService, FriendRequestService friendRequestService) {
        this.userService = userService;
        this.friendRequestService = friendRequestService;
    }

    @GetMapping("/search/global")
    public ResponseEntity<?> searchGlobalUsers(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        try {
            String currentUsername = authentication.getName();
            logger.info("Global search: user={}, query={}", currentUsername, query);
            Pageable pageable = PageRequest.of(page, size);
            Page<UserDto> users = userService.searchUsersGlobal(query, currentUsername, pageable);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            logger.error("Global search error: ", e);
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/search/connected")
    public ResponseEntity<?> searchConnectedUsers(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        try {
            String currentUsername = authentication.getName();
            logger.info("Connected search: user={}, query={}", currentUsername, query);
            Pageable pageable = PageRequest.of(page, size);
            Page<UserDto> users = friendRequestService.searchConnectedUsers(query, currentUsername, pageable);
            logger.info("Connected search results: {} users found", users.getTotalElements());
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            logger.error("Connected search error: ", e);
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/friend-requests/pending")
    public ResponseEntity<?> getPendingRequests(Authentication authentication) {
        try {
            String currentUsername = authentication.getName();
            var pendingRequests = friendRequestService.getPendingRequests(currentUsername);
            return ResponseEntity.ok(pendingRequests);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/friend-request/{username}")
    public ResponseEntity<?> sendFriendRequest(@PathVariable String username, Authentication authentication) {
        try {
            String currentUsername = authentication.getName();
            friendRequestService.sendFriendRequest(currentUsername, username);
            return ResponseEntity.ok(Map.of("message", "Friend request sent to " + username));
        } catch (Exception e) {
            logger.error("Friend request error: ", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/check-cooldown/{username}")
    public ResponseEntity<?> checkCooldown(@PathVariable String username, Authentication authentication) {
        try {
            String currentUsername = authentication.getName();
            Map<String, Object> response = friendRequestService.checkCooldown(currentUsername, username);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("hasCooldown", false));
        }
    }

    @PostMapping("/friend-request/reject/{requestId}")
    public ResponseEntity<?> rejectFriendRequest(@PathVariable Long requestId) {
        friendRequestService.rejectFriendRequest(requestId);
        return ResponseEntity.ok().body(Map.of("message", "Friend request rejected"));
    }

    @PostMapping("/friend-request/accept/{requestId}")
    public ResponseEntity<?> acceptFriendRequest(@PathVariable Long requestId) {
        try {
            friendRequestService.acceptFriendRequest(requestId);
            return ResponseEntity.ok(Map.of("message", "Friend request accepted"));
        } catch (Exception e) {
            logger.error("Accept friend request error: ", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}