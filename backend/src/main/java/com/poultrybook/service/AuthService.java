package com.poultrybook.service;

import com.poultrybook.domain.User;
import com.poultrybook.repository.UserRepository;
import com.poultrybook.security.JwtService;
import com.poultrybook.web.ApiException;
import com.poultrybook.web.dto.AuthDtos.AuthResponse;
import com.poultrybook.web.dto.AuthDtos.LoginRequest;
import com.poultrybook.web.dto.AuthDtos.RegisterRequest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User user = userRepository.save(User.builder()
                .name(req.name())
                .email(req.email())
                .phone(req.phone())
                .password(passwordEncoder.encode(req.password()))
                .farmName(req.farmName() == null || req.farmName().isBlank() ? "My Farm" : req.farmName())
                .build());
        return toResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), Map.of("uid", user.getId()));
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getFarmName());
    }
}
