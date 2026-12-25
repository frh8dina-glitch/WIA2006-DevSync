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

        public LoginRequest() {}

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody LoginRequest req) {
        Optional<AuthService.LoginResponse> result = authService.login(req.getUsername(), req.getPassword());
        if (result.isPresent()) {
            return ResponseEntity.ok(result.get());
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid username or password"));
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