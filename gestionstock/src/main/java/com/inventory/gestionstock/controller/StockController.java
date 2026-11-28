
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

import com.inventory.gestionstock.dto.StockRequestDTO;
import com.inventory.gestionstock.dto.StockResponseDTO;
import com.inventory.gestionstock.dto.StockSeuilRequestDTO;
import com.inventory.gestionstock.service.StockService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    // Consulter tous les stocks
    @GetMapping
    public ResponseEntity<List<StockResponseDTO>> obtenirTousLesStocks() {

        return ResponseEntity.ok(
                stockService.obtenirTousLesStocks()
        );
    }

    // Consulter un stock par ID
    @GetMapping("/{id}")
    public ResponseEntity<StockResponseDTO> obtenirStockParId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                stockService.obtenirStockParId(id)
        );
    }

    // Consulter les stocks d'un produit
    @GetMapping("/produit/{produitId}")
    public ResponseEntity<List<StockResponseDTO>> obtenirStocksParProduit(
            @PathVariable Long produitId) {

        return ResponseEntity.ok(
                stockService.obtenirStocksParProduit(produitId)
        );
    }

    // Consulter les stocks d'un entrepôt
    @GetMapping("/entrepot/{entrepotId}")
    public ResponseEntity<List<StockResponseDTO>> obtenirStocksParEntrepot(
            @PathVariable Long entrepotId) {

        return ResponseEntity.ok(
                stockService.obtenirStocksParEntrepot(entrepotId)
        );
    }

    // Créer un enregistrement de stock
    @PostMapping
    public ResponseEntity<StockResponseDTO> creerStock(
            @Valid @RequestBody StockRequestDTO dto) {

        StockResponseDTO stock = stockService.creerStock(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(stock);
    }

    // Modifier le seuil minimal
    @PatchMapping("/{id}/seuil")
    public ResponseEntity<StockResponseDTO> modifierSeuilMinimal(
            @PathVariable Long id,
            @Valid @RequestBody StockSeuilRequestDTO dto) {

        return ResponseEntity.ok(
                stockService.modifierSeuilMinimal(id, dto)
        );
    }
}
