
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.UtilisateurRequestDTO;
import com.inventory.gestionstock.dto.UtilisateurResponseDTO;
import com.inventory.gestionstock.entity.Utilisateur;
import com.inventory.gestionstock.enums.RoleUtilisateur;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.repository.UtilisateurRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    // Créer un utilisateur gestionnaire
    public UtilisateurResponseDTO creerGestionnaire(
            UtilisateurRequestDTO dto) {

        String email = dto.getEmail().trim().toLowerCase();

        if (utilisateurRepository.existsByEmail(email)) {
            throw new BusinessException(
                    "Cette adresse email est déjà utilisée."
            );
        }

        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(dto.getNom().trim());
        utilisateur.setEmail(email);

        // Hachage du mot de passe avec BCrypt
        utilisateur.setMotDePasse(
                passwordEncoder.encode(dto.getMotDePasse())
        );

        // Le rôle est attribué par le serveur
        utilisateur.setRole(RoleUtilisateur.GESTIONNAIRE);

        utilisateur.setActif(true);

        Utilisateur enregistre =
                utilisateurRepository.save(utilisateur);

        return convertirEnDTO(enregistre);
    }

    // Consulter tous les utilisateurs
    @Transactional(readOnly = true)
    public List<UtilisateurResponseDTO> obtenirTousLesUtilisateurs() {

        return utilisateurRepository.findAll()
                .stream()
                .map(this::convertirEnDTO)
                .toList();
    }

    // Convertir une entité en DTO
    private UtilisateurResponseDTO convertirEnDTO(
            Utilisateur utilisateur) {

        return UtilisateurResponseDTO.builder()
                .id(utilisateur.getId())
                .nom(utilisateur.getNom())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole())
                .actif(utilisateur.isActif())
                .dateCreation(utilisateur.getDateCreation())
                .build();
    }


    // Activer un utilisateur
    public UtilisateurResponseDTO activerUtilisateur(Long id) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Utilisateur introuvable : " + id
                        )
                );

        if (utilisateur.isActif()) {
            throw new BusinessException(
                    "Cet utilisateur est déjà actif."
            );
        }

        utilisateur.setActif(true);

        return convertirEnDTO(utilisateur);
    }

    // Désactiver un utilisateur
    public UtilisateurResponseDTO desactiverUtilisateur(Long id) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Utilisateur introuvable : " + id
                        )
                );

        if (!utilisateur.isActif()) {
            throw new BusinessException(
                    "Cet utilisateur est déjà désactivé."
            );
        }

        // Empêcher un administrateur de désactiver son propre compte
        String emailConnecte = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        if (utilisateur.getEmail().equalsIgnoreCase(emailConnecte)) {
            throw new BusinessException(
                    "Vous ne pouvez pas désactiver votre propre compte."
            );
        }

        // Empêcher la désactivation du dernier administrateur actif
        if (utilisateur.getRole() == RoleUtilisateur.ADMIN) {

            long nombreAdminsActifs =
                    utilisateurRepository.countByRoleAndActifTrue(
                            RoleUtilisateur.ADMIN
                    );

            if (nombreAdminsActifs <= 1) {
                throw new BusinessException(
                        "Impossible de désactiver le dernier administrateur actif."
                );
            }
        }

        utilisateur.setActif(false);

        return convertirEnDTO(utilisateur);
    }

}
