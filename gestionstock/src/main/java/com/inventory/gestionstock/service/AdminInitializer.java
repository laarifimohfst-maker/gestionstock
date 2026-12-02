package com.inventory.gestionstock.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger logger =
            LoggerFactory.getLogger(AdminInitializer.class);

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap-admin.password:}")
    private String adminPassword;

    @Value("${app.bootstrap-admin.name:}")
    private String adminName;

    @Value("${app.bootstrap-admin.reset-password:false}")
    private boolean resetPassword;

    @Bean
    public CommandLineRunner initialiserAdmin() {

        return args -> {

            if (adminEmail.isBlank() && adminPassword.isBlank()) {
                return;
            }

            if (adminEmail.isBlank() || adminPassword.isBlank()) {
                throw new IllegalStateException(
                        "Configuration administrateur incomplète."
                );
            }

            String email = adminEmail.trim()
                    .toLowerCase(Locale.ROOT);

            var utilisateurExistant =
                    utilisateurRepository.findByEmail(email);

            if (utilisateurExistant.isPresent()) {

                Utilisateur admin = utilisateurExistant.get();

                if (!resetPassword) {
                    return;
                }

                if (admin.getRole() != RoleUtilisateur.ADMIN) {
                    throw new IllegalStateException(
                            "Le compte configuré n'est pas administrateur."
                    );
                }

                verifierMotDePasse();

                admin.setMotDePasse(
                        passwordEncoder.encode(adminPassword)
                );

                utilisateurRepository.save(admin);

                logger.warn(
                        "Mot de passe administrateur réinitialisé. "
                        + "Désactivez ADMIN_RESET_PASSWORD."
                );

                return;
            }

            if (adminName.isBlank()) {
                throw new IllegalStateException(
                        "Le nom de l'administrateur est obligatoire."
                );
            }

            if (adminName.trim().length() > 100
                    || email.length() > 150) {
                throw new IllegalStateException(
                        "Configuration administrateur invalide."
                );
            }

            verifierMotDePasse();

            Utilisateur admin = new Utilisateur();

            admin.setNom(adminName.trim());
            admin.setEmail(email);

            admin.setMotDePasse(
                    passwordEncoder.encode(adminPassword)
            );

            admin.setRole(RoleUtilisateur.ADMIN);
            admin.setActif(true);

            utilisateurRepository.save(admin);

            logger.info("Administrateur initial créé.");
        };
    }

    private void verifierMotDePasse() {

        int tailleOctets = adminPassword
                .getBytes(StandardCharsets.UTF_8).length;

        if (adminPassword.length() < 8 || tailleOctets > 72) {
            throw new IllegalStateException(
                    "Le mot de passe administrateur doit contenir "
                    + "au moins 8 caractères et au maximum 72 octets."
            );
        }
    }
}