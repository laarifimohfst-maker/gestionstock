
package com.inventory.gestionstock.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.ProduitResponseDTO;
import com.inventory.gestionstock.service.ProduitService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/produits")
@RequiredArgsConstructor
public class ProduitController {

    private final ProduitService produitService;

    // Consulter tous les produits
    @GetMapping
    public ResponseEntity<List<ProduitResponseDTO>> obtenirTousLesProduits() {

        return ResponseEntity.ok(
                produitService.obtenirTousLesProduits()
        );
    }

    // Consulter un produit par son identifiant
    @GetMapping("/{id}")
    public ResponseEntity<ProduitResponseDTO> obtenirProduitParId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                produitService.obtenirProduitParId(id)
        );
    }

    // Ajouter un produit
    @PostMapping
    public ResponseEntity<ProduitResponseDTO> ajouterProduit(
            @Valid @RequestBody ProduitRequestDTO dto) {

        ProduitResponseDTO produit =
                produitService.ajouterProduit(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(produit);
    }

    // Modifier un produit
    @PutMapping("/{id}")
    public ResponseEntity<ProduitResponseDTO> modifierProduit(
            @PathVariable Long id,
            @Valid @RequestBody ProduitRequestDTO dto) {

        return ResponseEntity.ok(
                produitService.modifierProduit(id, dto)
        );
    }

    // Activer un produit
    @PatchMapping("/{id}/activer")
    public ResponseEntity<Void> activerProduit(
        @PathVariable Long id) {

    produitService.activerProduit(id);

    return ResponseEntity.noContent().build();
     }

    // Désactiver un produit
    @PatchMapping("/{id}/desactiver")
    public ResponseEntity<Void> desactiverProduit(
            @PathVariable Long id) {

        produitService.desactiverProduit(id);

        return ResponseEntity.noContent().build();
    }
}
