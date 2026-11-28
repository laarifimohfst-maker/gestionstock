
package com.inventory.gestionstock.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.FournisseurResponseDTO;
import com.inventory.gestionstock.service.FournisseurService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/fournisseurs")
@RequiredArgsConstructor
public class FournisseurController {

    private final FournisseurService fournisseurService;

    // Consulter tous les fournisseurs
    @GetMapping
    public ResponseEntity<List<FournisseurResponseDTO>>
            obtenirTousLesFournisseurs() {

        return ResponseEntity.ok(
                fournisseurService.obtenirTousLesFournisseurs()
        );
    }

    // Consulter un fournisseur par ID
    @GetMapping("/{id}")
    public ResponseEntity<FournisseurResponseDTO>
            obtenirFournisseurParId(@PathVariable Long id) {

        return ResponseEntity.ok(
                fournisseurService.obtenirFournisseurParId(id)
        );
    }

    // Ajouter un fournisseur
    @PostMapping
    public ResponseEntity<FournisseurResponseDTO>
            ajouterFournisseur(
                    @Valid @RequestBody FournisseurRequestDTO dto) {

        FournisseurResponseDTO fournisseur =
                fournisseurService.ajouterFournisseur(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(fournisseur);
    }

    // Modifier un fournisseur
    @PutMapping("/{id}")
    public ResponseEntity<FournisseurResponseDTO>
            modifierFournisseur(
                    @PathVariable Long id,
                    @Valid @RequestBody FournisseurRequestDTO dto) {

        return ResponseEntity.ok(
                fournisseurService.modifierFournisseur(id, dto)
        );
    }

    // Supprimer un fournisseur
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerFournisseur(
            @PathVariable Long id) {

        fournisseurService.supprimerFournisseur(id);

        return ResponseEntity.noContent().build();
    }
}
