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

    // TODO(pós-presente): quando criarmos o e-mail oficial da Le Petit,
    // implementar envio de e-mail de redefinição de senha e voltar
    // mustChangePassword=true para novos usuários.
    @Value("${LEPETIT_ADMIN_EMAIL:h.reis777@gmail.com}")
    private String adminEmail;

    @Value("${LEPETIT_ADMIN_PASSWORD:senh@123}")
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
                            .mustChangePassword(false)
                            .build();
                    users.save(admin);
                    log.info("Admin inicial criado: {} (senha inicial — troca de senha pendente de e-mail)", adminEmail);
                });
    }
}
