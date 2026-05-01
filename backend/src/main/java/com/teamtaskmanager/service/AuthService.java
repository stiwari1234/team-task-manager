package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.AuthRequest;
import com.teamtaskmanager.dto.AuthResponse;
import com.teamtaskmanager.dto.RegisterRequest;
import com.teamtaskmanager.dto.UserProfileResponse;
import com.teamtaskmanager.model.AppUser;
import com.teamtaskmanager.model.Role;
import com.teamtaskmanager.repository.AppUserRepository;
import com.teamtaskmanager.security.JwtService;
import java.time.Instant;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            AppUserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        Role requestedRole = request.role() == null ? Role.MEMBER : request.role();

        AppUser user = userRepository.save(AppUser.builder()
                .fullName(request.fullName())
                .email(request.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(requestedRole)
                .createdAt(Instant.now())
                .build());

        return buildAuthResponse(user);
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        AppUser user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return buildAuthResponse(user);
    }

    public UserProfileResponse getProfile(AppUser user) {
        return new UserProfileResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

    private AuthResponse buildAuthResponse(AppUser user) {
        return new AuthResponse(jwtService.generateToken(user.getEmail()), getProfile(user));
    }
}
