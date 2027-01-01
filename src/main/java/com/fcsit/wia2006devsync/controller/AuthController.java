package com.fcsit.wia2006devsync.controller;

import com.fcsit.wia2006devsync.model.AdminUser;
import com.fcsit.wia2006devsync.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public static class LoginRequest {
        private String username;
        private String password;
        private String role;

        public LoginRequest() {}

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    public static class RegisterRequest {
        private String username;
        private String password;
        private String fullName;
        private String role;

        public RegisterRequest() {}

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    @PostMapping("/register")
    public ResponseEntity<Object> register(@RequestBody RegisterRequest req) {
        if (req.getRole() != null && "admin".equalsIgnoreCase(req.getRole().trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Admin accounts cannot be created via public sign-up."));
        }
        if (req.getUsername() == null || !req.getUsername().trim().toLowerCase().endsWith(".edu.my")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please use a valid university email address ending in .edu.my."));
        }
        if (req.getPassword() == null || req.getPassword().length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Password must be at least 6 characters."));
        }
        if (authService.emailExists(req.getUsername())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "An account with this university email already exists. Please sign in."));
        }

        Optional<AuthService.LoginResponse> created = authService.register(
                req.getUsername(),
                req.getPassword(),
                req.getFullName(),
                "student"
        );

        if (created.isPresent()) {
            return ResponseEntity.status(HttpStatus.CREATED).body(created.get());
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Could not create account."));
    }

    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody LoginRequest req) {
        String role = (req.getRole() != null && "admin".equalsIgnoreCase(req.getRole())) ? "admin" : "student";
        Optional<AuthService.LoginResponse> result = authService.login(req.getUsername(), req.getPassword(), role);
        if (result.isPresent()) {
            return ResponseEntity.ok(result.get());
        }
        String errMsg = "admin".equals(role)
                ? "Invalid admin email or password"
                : "Invalid student email or password";
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", errMsg));
    }

    @GetMapping("/me")
    public ResponseEntity<Object> currentAdmin(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<AdminUser> adminOpt = authService.verifySession(authHeader);
        if (adminOpt.isPresent()) {
            AdminUser admin = adminOpt.get();
            return ResponseEntity.ok(Map.of(
                    "username", admin.getUsername(),
                    "fullName", admin.getFullName(),
                    "role", admin.getRole()
            ));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Not authenticated"));
    }

    @PostMapping("/logout")
    public ResponseEntity<Object> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.logout(authHeader);
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
}