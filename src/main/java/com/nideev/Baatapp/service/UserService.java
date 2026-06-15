package com.nideev.Baatapp.service;

import com.nideev.Baatapp.dto.UserDto;
import com.nideev.Baatapp.entity.User;
import com.nideev.Baatapp.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Page<UserDto> searchUsersGlobal(String query, String currentUsername, Pageable pageable) {
        if (query == null || query.trim().isEmpty()) {
            return Page.empty(pageable);
        }

        Page<User> users = userRepository.searchGlobalUsers(query, currentUsername, pageable);

        return users.map(this::convertToDto);
    }

    private UserDto convertToDto(User user) {
        return UserDto.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .build();
    }
}