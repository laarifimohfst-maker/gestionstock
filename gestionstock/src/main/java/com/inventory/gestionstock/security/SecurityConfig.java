
package com.inventory.gestionstock.security;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final UserDetailsService userDetailsService;

    // Hachage des mots de passe
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Fournisseur d'authentification
    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder());

        return provider;
    }

    // Gestionnaire d'authentification
    @Bean
    public AuthenticationManager authenticationManager() {

        return new ProviderManager(authenticationProvider());
    }

    // Configuration CORS
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // Origine du frontend React
        configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
        );

        // Méthodes HTTP autorisées
        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        // En-têtes HTTP autorisés
        configuration.setAllowedHeaders(
                List.of(
                        "Authorization",
                        "Content-Type",
                        "Accept"
                )
        );

        // Authentification JWT sans cookies
        configuration.setAllowCredentials(false);

        // Durée du cache des requêtes preflight
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/api/**",
                configuration
        );

        return source;
    }

    // Configuration des autorisations
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            // Activation de CORS
            .cors(cors -> cors.configurationSource(
                    corsConfigurationSource()
            ))

            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authenticationProvider(authenticationProvider())

            .authorizeHttpRequests(auth -> auth

                // Authentification publique
                .requestMatchers("/api/auth/**").permitAll()

                // Dashboard : ADMIN et GESTIONNAIRE
                .requestMatchers("/api/dashboard/**")
                    .hasAnyRole("ADMIN", "GESTIONNAIRE")

                // Gestion des utilisateurs : ADMIN uniquement
                .requestMatchers("/api/utilisateurs/**")
                    .hasRole("ADMIN")

                // Gestion des produits, catégories,
                // fournisseurs et entrepôts
                .requestMatchers(
                    "/api/produits/**",
                    "/api/categories/**",
                    "/api/fournisseurs/**",
                    "/api/entrepots/**"
                ).hasRole("ADMIN")

                // Stocks : ADMIN et GESTIONNAIRE
                .requestMatchers("/api/stocks/**")
                    .hasAnyRole("ADMIN", "GESTIONNAIRE")

                // Mouvements : ADMIN et GESTIONNAIRE
                .requestMatchers("/api/mouvements/**")
                    .hasAnyRole("ADMIN", "GESTIONNAIRE")

                // Toutes les autres routes nécessitent
                // une authentification
                .anyRequest().authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
