package com.lepetit.api.config;

import com.lepetit.api.domain.User;
import com.lepetit.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Value("${LEPETIT_ADMIN_EMAIL:admin@lepetit.local}")
    private String adminEmail;

    @Value("${LEPETIT_ADMIN_PASSWORD:senha@123}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        users.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(
                u -> log.info("Admin já existe"),
                () -> {
                    User admin = User.builder()
                            .email(adminEmail)
                            .passwordHash(encoder.encode(adminPassword))
                            .role(User.Role.ADMIN)
                            .mustChangePassword(true)
                            .build();
                    users.save(admin);
                    log.info("Admin inicial criado: {} (troca de senha obrigatória no 1º login)", adminEmail);
                });
    }
}
