package com.nideev.Baatapp.service;

import com.nideev.Baatapp.dto.AuthRequest;
import com.nideev.Baatapp.dto.AuthResponse;
import com.nideev.Baatapp.entity.User;
import com.nideev.Baatapp.repository.UserRepository;
import com.nideev.Baatapp.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    private AuthRequest authRequest;
    private User user;

    @BeforeEach
    void setUp() {
        authRequest = new AuthRequest("tester", "password123", "test@example.com");
        user = User.builder()
                .id(1L)
                .username("tester")
                .email("test@example.com")
                .password("hashedPassword")
                .build();
    }

    @Test
    void testRegisterSuccess() {
        when(userRepository.existsByUsername(authRequest.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(authRequest.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(authRequest.getPassword())).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user);
        when(jwtUtil.generateToken(authRequest.getUsername())).thenReturn("jwt_token");

        AuthResponse response = authService.register(authRequest);

        assertNotNull(response);
        assertEquals("tester", response.getUsername());
        assertEquals("jwt_token", response.getToken());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void testRegisterUsernameExists() {
        when(userRepository.existsByUsername(authRequest.getUsername())).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> authService.register(authRequest));
    }

    @Test
    void testLoginSuccess() {
        when(userRepository.findByUsername(authRequest.getUsername())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(authRequest.getPassword(), user.getPassword())).thenReturn(true);
        when(jwtUtil.generateToken(authRequest.getUsername())).thenReturn("jwt_token");

        AuthResponse response = authService.login(authRequest);

        assertNotNull(response);
        assertEquals("tester", response.getUsername());
        assertEquals("jwt_token", response.getToken());
    }

    @Test
    void testLoginInvalidCredentials() {
        when(userRepository.findByUsername(authRequest.getUsername())).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> authService.login(authRequest));
    }
}