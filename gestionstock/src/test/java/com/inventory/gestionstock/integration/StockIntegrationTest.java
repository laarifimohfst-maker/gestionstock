
package com.inventory.gestionstock.integration;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.StockRequestDTO;
import com.inventory.gestionstock.dto.StockResponseDTO;
import com.inventory.gestionstock.dto.StockSeuilRequestDTO;
import com.inventory.gestionstock.repository.StockRepository;
import com.inventory.gestionstock.service.CategorieService;
import com.inventory.gestionstock.service.EntrepotService;
import com.inventory.gestionstock.service.FournisseurService;
import com.inventory.gestionstock.service.ProduitService;
import com.inventory.gestionstock.service.StockService;

@SpringBootTest
@Transactional
class StockIntegrationTest {

    @Autowired
    private CategorieService categorieService;

    @Autowired
    private FournisseurService fournisseurService;

    @Autowired
    private ProduitService produitService;

    @Autowired
    private EntrepotService entrepotService;

    @Autowired
    private StockService stockService;

    @Autowired
    private StockRepository stockRepository;

    // Préparer un produit actif
    private Long creerProduit() {

        // 1. Créer une catégorie
        CategorieRequestDTO categorieDTO =
                new CategorieRequestDTO();

        categorieDTO.setNom("Categorie Stock Test");
        categorieDTO.setDescription("Test stock");

        var categorie =
                categorieService.ajouterCategorie(categorieDTO);

        // 2. Créer un fournisseur
        FournisseurRequestDTO fournisseurDTO =
                new FournisseurRequestDTO();

        fournisseurDTO.setNom("Fournisseur Stock Test");
        fournisseurDTO.setEmail("stock@test.com");
        fournisseurDTO.setTelephone("0612345678");
        fournisseurDTO.setAdresse("Casablanca");

        var fournisseur =
                fournisseurService.ajouterFournisseur(fournisseurDTO);

        // 3. Créer un produit
        ProduitRequestDTO produitDTO =
                new ProduitRequestDTO();

        produitDTO.setReference("STOCK-PROD-001");
        produitDTO.setNom("Produit Stock Test");
        produitDTO.setDescription("Produit de test");
        produitDTO.setPrixUnitaire(new BigDecimal("200.00"));
        produitDTO.setCategorieId(categorie.getId());
        produitDTO.setFournisseurId(fournisseur.getId());

        var produit =
                produitService.ajouterProduit(produitDTO);

        // 4. Activer le produit
        produitService.activerProduit(produit.getId());

        return produit.getId();
    }

    // Préparer un entrepôt actif
    private Long creerEntrepot() {

        EntrepotRequestDTO dto =
                new EntrepotRequestDTO();

        dto.setCode("STOCK-ENT-001");
        dto.setNom("Entrepôt Stock Test");
        dto.setAdresse("Casablanca");
        dto.setDescription("Entrepôt de test");

        return entrepotService.ajouterEntrepot(dto).getId();
    }

    // Préparer un enregistrement de stock
    private StockResponseDTO creerStock() {

        StockRequestDTO dto =
                new StockRequestDTO();

        dto.setProduitId(creerProduit());
        dto.setEntrepotId(creerEntrepot());
        dto.setSeuilMinimal(10);

        return stockService.creerStock(dto);
    }

    // Test 1 : création d'un stock
    @Test
    void creerStock_DonneesValides_CreeStock() {

        StockResponseDTO resultat = creerStock();

        assertNotNull(resultat);
        assertNotNull(resultat.getId());

        assertEquals(0, resultat.getQuantiteDisponible());
        assertEquals(10, resultat.getSeuilMinimal());
        assertTrue(resultat.isStockFaible());
    }

    // Test 2 : consultation d'un stock par ID
    @Test
    void obtenirStockParId_StockExistant_RetourneStock() {

        StockResponseDTO cree = creerStock();

        StockResponseDTO resultat =
                stockService.obtenirStockParId(cree.getId());

        assertNotNull(resultat);
        assertEquals(cree.getId(), resultat.getId());
        assertEquals(0, resultat.getQuantiteDisponible());
    }

    // Test 3 : consultation des stocks d'un produit
    @Test
    void obtenirStocksParProduit_ProduitExistant_RetourneListe() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot();

        StockRequestDTO dto =
                new StockRequestDTO();

        dto.setProduitId(produitId);
        dto.setEntrepotId(entrepotId);
        dto.setSeuilMinimal(5);

        stockService.creerStock(dto);

        var resultat =
                stockService.obtenirStocksParProduit(produitId);

        assertEquals(1, resultat.size());
        assertEquals(produitId, resultat.get(0).getProduitId());
    }

    // Test 4 : consultation des stocks d'un entrepôt
    @Test
    void obtenirStocksParEntrepot_EntrepotExistant_RetourneListe() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot();

        StockRequestDTO dto =
                new StockRequestDTO();

        dto.setProduitId(produitId);
        dto.setEntrepotId(entrepotId);
        dto.setSeuilMinimal(8);

        stockService.creerStock(dto);

        var resultat =
                stockService.obtenirStocksParEntrepot(entrepotId);

        assertEquals(1, resultat.size());
        assertEquals(entrepotId, resultat.get(0).getEntrepotId());
    }

    // Test 5 : modification du seuil minimal
    @Test
    void modifierSeuilMinimal_DonneesValides_ModifieSeuil() {

        StockResponseDTO cree = creerStock();

        StockSeuilRequestDTO dto =
                new StockSeuilRequestDTO();

        dto.setSeuilMinimal(20);

        StockResponseDTO resultat =
                stockService.modifierSeuilMinimal(
                        cree.getId(),
                        dto
                );

        assertEquals(20, resultat.getSeuilMinimal());

        StockResponseDTO stockRecupere =
                stockService.obtenirStockParId(cree.getId());

        assertEquals(20, stockRecupere.getSeuilMinimal());
    }

    // Test 6 : vérifier la persistance dans MySQL
    @Test
    void creerStock_StockEnregistre_ExisteDansBaseDeDonnees() {

        StockResponseDTO resultat = creerStock();

        assertTrue(
                stockRepository.existsById(resultat.getId())
        );
    }
}
