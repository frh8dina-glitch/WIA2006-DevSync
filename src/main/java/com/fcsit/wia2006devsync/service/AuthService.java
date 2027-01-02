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
    private final Map<String, String> activeSessions = new ConcurrentHashMap<>();

    public AuthService(AdminUserRepository adminRepo) {
        this.adminRepo = adminRepo;
    }

    public record LoginResponse(String token, String username, String fullName, String role) {}

    public String hashPassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
    }



    public Optional<LoginResponse> register(String username, String password, String fullName, String role) {
        if (username == null || username.isBlank() || password == null || password.length() < 6) {
            return Optional.empty();
        }
        String cleanEmail = username.trim().toLowerCase();

        if (adminRepo.findByUsernameIgnoreCase(cleanEmail).isPresent()) {
            return Optional.empty();
        }

        String resolvedName = (fullName != null && !fullName.isBlank())
                ? fullName.trim()
                : formatNameFromEmail(cleanEmail);

        AdminUser created = adminRepo.save(new AdminUser(
                cleanEmail,
                hashPassword(password),
                resolvedName,
                "student"
        ));

        return Optional.of(issueSession(created, "student"));
    }

    public boolean emailExists(String username) {
        if (username == null || username.isBlank()) return false;
        return adminRepo.findByUsernameIgnoreCase(username.trim().toLowerCase()).isPresent();
    }

    public Optional<LoginResponse> login(String username, String password, String expectedRole) {
        if (username == null || password == null) return Optional.empty();
        String cleanEmail = username.trim().toLowerCase();
        String requestedRole = ("admin".equalsIgnoreCase(expectedRole)) ? "admin" : "student";

        Optional<AdminUser> userOpt = adminRepo.findByUsernameIgnoreCase(cleanEmail);
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        AdminUser user = userOpt.get();
        String storedRole = user.getRole() == null ? "" : user.getRole().trim().toLowerCase();

        boolean roleAllowed = "both".equals(storedRole) || storedRole.equals(requestedRole);
        if (expectedRole != null && !expectedRole.isBlank() && !roleAllowed) {
            return Optional.empty();
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            return Optional.empty();
        }

        String sessionRole = "both".equals(storedRole) ? requestedRole : storedRole;
        return Optional.of(issueSession(user, sessionRole));
    }

    public Optional<LoginResponse> login(String username, String password) {
        return login(username, password, null);
    }

    private LoginResponse issueSession(AdminUser user, String activeRole) {
        String token = UUID.randomUUID().toString();
        activeSessions.put(token, user.getUsername());
        return new LoginResponse(token, user.getUsername(), user.getFullName(), activeRole);
    }

    public Optional<AdminUser> verifySession(String authHeader) {
        String token = extractToken(authHeader);
        if (token == null) return Optional.empty();
        String username = activeSessions.get(token);
        if (username == null) return Optional.empty();
        return adminRepo.findByUsernameIgnoreCase(username);
    }

    public void logout(String authHeader) {
        String token = extractToken(authHeader);
        if (token != null) {
            activeSessions.remove(token);
        }
    }

    private String extractToken(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) return null;
        if (authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7).trim();
        }
        return authHeader.trim();
    }

    private String formatNameFromEmail(String email) {
        String local = email.split("@")[0];
        String[] parts = local.split("[._-]+");
        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            if (!p.isEmpty()) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(Character.toUpperCase(p.charAt(0))).append(p.substring(1));
            }
        }
        return sb.length() > 0 ? sb.toString() : "FCSIT Member";
    }
}