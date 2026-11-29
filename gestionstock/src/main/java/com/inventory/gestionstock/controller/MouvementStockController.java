
package com.inventory.gestionstock.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.gestionstock.dto.MouvementStockRequestDTO;
import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.service.MouvementStockService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mouvements")
@RequiredArgsConstructor
public class MouvementStockController {

    private final MouvementStockService mouvementStockService;

    // Effectuer une entrée, sortie ou transfert
    @PostMapping
    public ResponseEntity<MouvementStockResponseDTO> effectuerMouvement(
            @Valid @RequestBody MouvementStockRequestDTO dto) {

        MouvementStockResponseDTO mouvement =
                mouvementStockService.effectuerMouvement(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(mouvement);
    }

    // Consulter tous les mouvements
    @GetMapping
    public ResponseEntity<List<MouvementStockResponseDTO>>
            obtenirTousLesMouvements() {

        return ResponseEntity.ok(
                mouvementStockService.obtenirTousLesMouvements()
        );
    }

    // Consulter l'historique d'un stock
    @GetMapping("/stock/{stockId}")
    public ResponseEntity<List<MouvementStockResponseDTO>>
            obtenirMouvementsParStock(
                    @PathVariable Long stockId) {

        return ResponseEntity.ok(
                mouvementStockService.obtenirMouvementsParStock(stockId)
        );
    }
}
