package com.lepetit.api.web;

import com.lepetit.api.domain.User;
import com.lepetit.api.repository.UserRepository;
import com.lepetit.api.security.JwtService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository users;
    private final JwtService jwt;
    private final PasswordEncoder encoder;

    public record LoginRequest(String email, String password) {}
    public record LoginResponse(String token, String role, String email, boolean mustChangePassword) {}

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        User user = users.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas"));
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas");
        }
        return new LoginResponse(jwt.generate(user), user.getRole().name(),
                user.getEmail(), user.isMustChangePassword());
    }

    @GetMapping("/me")
    public Map<String, Object> me() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        User user = users.findById(Long.valueOf(String.valueOf(auth.getPrincipal())))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "mustChangePassword", user.isMustChangePassword());
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(@RequestBody Map<String, String> body,
                                              @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Claims claims = jwt.parse(token);
        User user = users.findById(Long.valueOf(claims.getSubject()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        String current = body.get("currentPassword");
        String next = body.get("newPassword");
        if (next == null || next.length() < 6 || next.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nova senha deve ter entre 6 e 12 caracteres");
        }
        if (!encoder.matches(current, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha atual incorreta");
        }
        user.setPasswordHash(encoder.encode(next));
        user.setMustChangePassword(false);
        users.save(user);
        return Map.of("status", "ok", "token", jwt.generate(user));
    }
}
