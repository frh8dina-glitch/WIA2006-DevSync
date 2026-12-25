package com.fcsit.wia2006devsync.service;

import com.fcsit.wia2006devsync.model.AdminUser;
import com.fcsit.wia2006devsync.repository.AdminUserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private final AdminUserRepository adminRepo;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    // Maps active Bearer token -> username
    private final Map<String, String> activeSessions = new ConcurrentHashMap<>();

    public AuthService(AdminUserRepository adminRepo) {
        this.adminRepo = adminRepo;
    }

    public record LoginResponse(String token, String username, String fullName, String role) {}

    public Optional<LoginResponse> login(String username, String rawPassword) {
        if (username == null || rawPassword == null) return Optional.empty();

        return adminRepo.findByUsernameIgnoreCase(username.trim())
                .filter(admin -> passwordEncoder.matches(rawPassword, admin.getPasswordHash()))
                .map(admin -> {
                    String token = UUID.randomUUID().toString();
                    activeSessions.put(token, admin.getUsername());
                    return new LoginResponse(token, admin.getUsername(), admin.getFullName(), admin.getRole());
                });
    }

    public void logout(String authHeader) {
        extractToken(authHeader).ifPresent(activeSessions::remove);
    }

    public Optional<AdminUser> verifySession(String authHeader) {
        return extractToken(authHeader)
                .map(activeSessions::get)
                .flatMap(adminRepo::findByUsernameIgnoreCase);
    }

    public String hashPassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
    }

    private Optional<String> extractToken(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) return Optional.empty();
        if (authHeader.startsWith("Bearer ")) {
            return Optional.of(authHeader.substring(7).trim());
        }
        return Optional.of(authHeader.trim());
    }
}