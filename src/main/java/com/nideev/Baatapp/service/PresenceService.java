package com.nideev.Baatapp.service;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class PresenceService {

    private final RedisTemplate<String, String> redisTemplate;
    private static final String PRESENCE_KEY_PREFIX = "presence:";
    private static final long PRESENCE_TTL = 5; // 5 minutes

    public PresenceService(RedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void markOnline(String username, Long conversationId) {
        String key = PRESENCE_KEY_PREFIX + conversationId;
        redisTemplate.opsForSet().add(key, username);
        redisTemplate.expire(key, PRESENCE_TTL, TimeUnit.MINUTES);
    }

    public void markOffline(String username, Long conversationId) {
        String key = PRESENCE_KEY_PREFIX + conversationId;
        redisTemplate.opsForSet().remove(key, username);
    }

    public Set<String> getOnlineUsers(Long conversationId) {
        String key = PRESENCE_KEY_PREFIX + conversationId;
        Set<String> members = redisTemplate.opsForSet().members(key);
        return members != null ? members : Set.of();
    }

    public long getOnlineCount(Long conversationId) {
        String key = PRESENCE_KEY_PREFIX + conversationId;
        return redisTemplate.opsForSet().size(key);
    }
}