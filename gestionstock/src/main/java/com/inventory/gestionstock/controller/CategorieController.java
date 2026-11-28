
package com.inventory.gestionstock.controller;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.CategorieResponseDTO;

import com.inventory.gestionstock.service.CategorieService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategorieController {

    private final CategorieService categorieService;

    // Consulter toutes les catégories
    @GetMapping
    public ResponseEntity<List<CategorieResponseDTO>>
            obtenirToutesLesCategories() {

        return ResponseEntity.ok(
                categorieService.obtenirToutesLesCategories()
        );
    }

    // Consulter une catégorie par ID
    @GetMapping("/{id}")
    public ResponseEntity<CategorieResponseDTO>
            obtenirCategorieParId(@PathVariable Long id) {

        return ResponseEntity.ok(
                categorieService.obtenirCategorieParId(id)
        );
    }

    // Ajouter une catégorie
    @PostMapping
    public ResponseEntity<CategorieResponseDTO>
            ajouterCategorie(
                    @Valid @RequestBody CategorieRequestDTO dto) {

        CategorieResponseDTO categorie =
                categorieService.ajouterCategorie(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categorie);
    }

    // Modifier une catégorie
    @PutMapping("/{id}")
    public ResponseEntity<CategorieResponseDTO>
            modifierCategorie(
                    @PathVariable Long id,
                    @Valid @RequestBody CategorieRequestDTO dto) {

        return ResponseEntity.ok(
                categorieService.modifierCategorie(id, dto)
        );
    }

    // Supprimer une catégorie
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerCategorie(
            @PathVariable Long id) {

        categorieService.supprimerCategorie(id);

        return ResponseEntity.noContent().build();
    }
}
