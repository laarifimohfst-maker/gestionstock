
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

import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.EntrepotResponseDTO;
import com.inventory.gestionstock.service.EntrepotService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/entrepots")
@RequiredArgsConstructor
public class EntrepotController {

    private final EntrepotService entrepotService;

    // Consulter tous les entrepôts
    @GetMapping
    public ResponseEntity<List<EntrepotResponseDTO>>
            obtenirTousLesEntrepots() {

        return ResponseEntity.ok(
                entrepotService.obtenirTousLesEntrepots()
        );
    }

    // Consulter un entrepôt par ID
    @GetMapping("/{id}")
    public ResponseEntity<EntrepotResponseDTO>
            obtenirEntrepotParId(@PathVariable Long id) {

        return ResponseEntity.ok(
                entrepotService.obtenirEntrepotParId(id)
        );
    }

    // Ajouter un entrepôt
    @PostMapping
    public ResponseEntity<EntrepotResponseDTO>
            ajouterEntrepot(
                    @Valid @RequestBody EntrepotRequestDTO dto) {

        EntrepotResponseDTO entrepot =
                entrepotService.ajouterEntrepot(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(entrepot);
    }

    // Modifier un entrepôt
    @PutMapping("/{id}")
    public ResponseEntity<EntrepotResponseDTO>
            modifierEntrepot(
                    @PathVariable Long id,
                    @Valid @RequestBody EntrepotRequestDTO dto) {

        return ResponseEntity.ok(
                entrepotService.modifierEntrepot(id, dto)
        );
    }

    // Désactiver un entrepôt
    @PatchMapping("/{id}/desactiver")
    public ResponseEntity<Void> desactiverEntrepot(
            @PathVariable Long id) {

        entrepotService.desactiverEntrepot(id);

        return ResponseEntity.noContent().build();
    }

    // Réactiver un entrepôt
    @PatchMapping("/{id}/reactiver")
    public ResponseEntity<Void> reactiverEntrepot(
            @PathVariable Long id) {

        entrepotService.reactiverEntrepot(id);

        return ResponseEntity.noContent().build();
    }
}
