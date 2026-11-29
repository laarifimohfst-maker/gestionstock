
package com.inventory.gestionstock.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.gestionstock.dto.UtilisateurRequestDTO;
import com.inventory.gestionstock.dto.UtilisateurResponseDTO;
import com.inventory.gestionstock.service.UtilisateurService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    // Créer un gestionnaire
    @PostMapping
    public ResponseEntity<UtilisateurResponseDTO> creerGestionnaire(
            @Valid @RequestBody UtilisateurRequestDTO dto) {

        UtilisateurResponseDTO utilisateur =
                utilisateurService.creerGestionnaire(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(utilisateur);
    }

    // Consulter tous les utilisateurs
    @GetMapping
    public ResponseEntity<List<UtilisateurResponseDTO>>
            obtenirTousLesUtilisateurs() {

        return ResponseEntity.ok(
                utilisateurService.obtenirTousLesUtilisateurs()
        );
    }

    // Activer un utilisateur
    @PatchMapping("/{id}/activer")
    public ResponseEntity<UtilisateurResponseDTO> activerUtilisateur(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                utilisateurService.activerUtilisateur(id)
        );
    }

    // Désactiver un utilisateur
    @PatchMapping("/{id}/desactiver")
    public ResponseEntity<UtilisateurResponseDTO> desactiverUtilisateur(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                utilisateurService.desactiverUtilisateur(id)
        );
    }
}
