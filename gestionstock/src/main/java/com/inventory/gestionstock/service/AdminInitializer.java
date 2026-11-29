
package com.inventory.gestionstock.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.inventory.gestionstock.entity.Utilisateur;
import com.inventory.gestionstock.enums.RoleUtilisateur;
import com.inventory.gestionstock.repository.UtilisateurRepository;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class AdminInitializer {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap-admin.password:}")
    private String adminPassword;

    @Value("${app.bootstrap-admin.name:}")
    private String adminName;

    @Bean
    public CommandLineRunner initialiserAdmin() {

        return args -> {

            if (adminEmail.isBlank()
                    || adminPassword.isBlank()
                    || adminName.isBlank()) {
                return;
            }

            String email = adminEmail.trim().toLowerCase();

            if (utilisateurRepository.existsByEmail(email)) {
                return;
            }

            Utilisateur admin = new Utilisateur();

            admin.setNom(adminName.trim());
            admin.setEmail(email);
            admin.setMotDePasse(
                    passwordEncoder.encode(adminPassword)
            );
            admin.setRole(RoleUtilisateur.ADMIN);
            admin.setActif(true);

            utilisateurRepository.save(admin);

            System.out.println("Administrateur initial créé.");
        };
    }
}
