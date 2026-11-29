
package com.inventory.gestionstock.integration;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.MouvementStockRequestDTO;
import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.StockRequestDTO;
import com.inventory.gestionstock.dto.StockResponseDTO;
import com.inventory.gestionstock.enums.TypeMouvement;
import com.inventory.gestionstock.service.CategorieService;
import com.inventory.gestionstock.service.EntrepotService;
import com.inventory.gestionstock.service.FournisseurService;
import com.inventory.gestionstock.service.MouvementStockService;
import com.inventory.gestionstock.service.ProduitService;
import com.inventory.gestionstock.service.StockService;

@SpringBootTest
@Transactional
class MouvementStockIntegrationTest {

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
    private MouvementStockService mouvementStockService;

    // Créer un produit actif
    private Long creerProduit() {

        CategorieRequestDTO categorieDTO =
                new CategorieRequestDTO();

        categorieDTO.setNom("Categorie Mouvement Test");
        categorieDTO.setDescription("Test mouvement");

        var categorie =
                categorieService.ajouterCategorie(categorieDTO);

        FournisseurRequestDTO fournisseurDTO =
                new FournisseurRequestDTO();

        fournisseurDTO.setNom("Fournisseur Mouvement Test");
        fournisseurDTO.setEmail("mouvement@test.com");
        fournisseurDTO.setTelephone("0612345678");
        fournisseurDTO.setAdresse("Casablanca");

        var fournisseur =
                fournisseurService.ajouterFournisseur(fournisseurDTO);

        ProduitRequestDTO produitDTO =
                new ProduitRequestDTO();

        produitDTO.setReference("MVT-PROD-001");
        produitDTO.setNom("Produit Mouvement Test");
        produitDTO.setDescription("Produit de test");
        produitDTO.setPrixUnitaire(new BigDecimal("250.00"));
        produitDTO.setCategorieId(categorie.getId());
        produitDTO.setFournisseurId(fournisseur.getId());

        var produit =
                produitService.ajouterProduit(produitDTO);

        produitService.activerProduit(produit.getId());

        return produit.getId();
    }

    // Créer un entrepôt actif
    private Long creerEntrepot(String code) {

        EntrepotRequestDTO dto =
                new EntrepotRequestDTO();

        dto.setCode(code);
        dto.setNom("Entrepôt " + code);
        dto.setAdresse("Casablanca");

        return entrepotService.ajouterEntrepot(dto).getId();
    }

    // Créer un stock
    private Long creerStock(Long produitId, Long entrepotId) {

        StockRequestDTO dto =
                new StockRequestDTO();

        dto.setProduitId(produitId);
        dto.setEntrepotId(entrepotId);
        dto.setSeuilMinimal(10);

        StockResponseDTO stock = stockService.creerStock(dto);

        return stock.getId();
    }

    // Effectuer une entrée
    private MouvementStockResponseDTO effectuerEntree(
            Long stockDestinationId, int quantite) {

        MouvementStockRequestDTO dto =
                new MouvementStockRequestDTO();

        dto.setType(TypeMouvement.ENTREE);
        dto.setQuantite(quantite);
        dto.setStockDestinationId(stockDestinationId);
        dto.setMotif("Approvisionnement de test");

        return mouvementStockService.effectuerMouvement(dto);
    }

    // Test 1 : entrée de stock
    @Test
    void effectuerEntree_QuantiteValide_AugmenteStock() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot("MVT-ENT-001");

        Long stockId = creerStock(produitId, entrepotId);

        MouvementStockResponseDTO resultat =
                effectuerEntree(stockId, 50);

        assertNotNull(resultat);
        assertEquals(TypeMouvement.ENTREE, resultat.getType());
        assertEquals(50, resultat.getQuantite());
        assertEquals(0, resultat.getQuantiteDestinationAvant());
        assertEquals(50, resultat.getQuantiteDestinationApres());

        StockResponseDTO stock =
                stockService.obtenirStockParId(stockId);

        assertEquals(50, stock.getQuantiteDisponible());
    }

    // Test 2 : sortie de stock
    @Test
    void effectuerSortie_QuantiteDisponible_DiminueStock() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot("MVT-ENT-002");

        Long stockId = creerStock(produitId, entrepotId);

        effectuerEntree(stockId, 50);

        MouvementStockRequestDTO dto =
                new MouvementStockRequestDTO();

        dto.setType(TypeMouvement.SORTIE);
        dto.setQuantite(20);
        dto.setStockSourceId(stockId);
        dto.setMotif("Sortie de test");

        MouvementStockResponseDTO resultat =
                mouvementStockService.effectuerMouvement(dto);

        assertEquals(TypeMouvement.SORTIE, resultat.getType());
        assertEquals(20, resultat.getQuantite());
        assertEquals(50, resultat.getQuantiteSourceAvant());
        assertEquals(30, resultat.getQuantiteSourceApres());

        StockResponseDTO stock =
                stockService.obtenirStockParId(stockId);

        assertEquals(30, stock.getQuantiteDisponible());
    }

    // Test 3 : sortie avec stock insuffisant
    @Test
    void effectuerSortie_StockInsuffisant_DeclencheException() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot("MVT-ENT-003");

        Long stockId = creerStock(produitId, entrepotId);

        MouvementStockRequestDTO dto =
                new MouvementStockRequestDTO();

        dto.setType(TypeMouvement.SORTIE);
        dto.setQuantite(10);
        dto.setStockSourceId(stockId);
        dto.setMotif("Sortie impossible");

        assertThrows(
                RuntimeException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        StockResponseDTO stock =
                stockService.obtenirStockParId(stockId);

        assertEquals(0, stock.getQuantiteDisponible());
    }

    // Test 4 : transfert entre deux entrepôts
    @Test
    void effectuerTransfert_StocksValides_TransfereQuantite() {

        Long produitId = creerProduit();

        Long entrepot1 = creerEntrepot("MVT-ENT-004");
        Long entrepot2 = creerEntrepot("MVT-ENT-005");

        Long stockSourceId = creerStock(produitId, entrepot1);
        Long stockDestinationId = creerStock(produitId, entrepot2);

        effectuerEntree(stockSourceId, 100);

        MouvementStockRequestDTO dto =
                new MouvementStockRequestDTO();

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setQuantite(40);
        dto.setStockSourceId(stockSourceId);
        dto.setStockDestinationId(stockDestinationId);
        dto.setMotif("Transfert de test");

        MouvementStockResponseDTO resultat =
                mouvementStockService.effectuerMouvement(dto);

        assertEquals(TypeMouvement.TRANSFERT, resultat.getType());
        assertEquals(40, resultat.getQuantite());

        StockResponseDTO source =
                stockService.obtenirStockParId(stockSourceId);

        StockResponseDTO destination =
                stockService.obtenirStockParId(stockDestinationId);

        assertEquals(60, source.getQuantiteDisponible());
        assertEquals(40, destination.getQuantiteDisponible());
    }

    // Test 5 : transfert entre produits différents
    @Test
    void effectuerTransfert_ProduitsDifferents_DeclencheException() {

        Long produit1 = creerProduit();

        // Créer un deuxième produit
        CategorieRequestDTO categorieDTO =
                new CategorieRequestDTO();

        categorieDTO.setNom("Deuxieme Categorie MVT");
        categorieDTO.setDescription("Test");

        var categorie =
                categorieService.ajouterCategorie(categorieDTO);

        FournisseurRequestDTO fournisseurDTO =
                new FournisseurRequestDTO();

        fournisseurDTO.setNom("Deuxieme Fournisseur MVT");
        fournisseurDTO.setEmail("mouvement2@test.com");
        fournisseurDTO.setTelephone("0612345679");
        fournisseurDTO.setAdresse("Rabat");

        var fournisseur =
                fournisseurService.ajouterFournisseur(fournisseurDTO);

        ProduitRequestDTO produitDTO =
                new ProduitRequestDTO();

        produitDTO.setReference("MVT-PROD-002");
        produitDTO.setNom("Deuxieme Produit");
        produitDTO.setPrixUnitaire(new BigDecimal("100.00"));
        produitDTO.setCategorieId(categorie.getId());
        produitDTO.setFournisseurId(fournisseur.getId());

        var produit2 =
                produitService.ajouterProduit(produitDTO);

        produitService.activerProduit(produit2.getId());

        Long entrepot1 = creerEntrepot("MVT-ENT-006");
        Long entrepot2 = creerEntrepot("MVT-ENT-007");

        Long stock1 = creerStock(produit1, entrepot1);
        Long stock2 = creerStock(produit2.getId(), entrepot2);

        effectuerEntree(stock1, 50);

        MouvementStockRequestDTO dto =
                new MouvementStockRequestDTO();

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setQuantite(10);
        dto.setStockSourceId(stock1);
        dto.setStockDestinationId(stock2);

        assertThrows(
                RuntimeException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );
    }

    // Test 6 : consulter tous les mouvements
    @Test
    void obtenirTousLesMouvements_RetourneHistorique() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot("MVT-ENT-008");

        Long stockId = creerStock(produitId, entrepotId);

        effectuerEntree(stockId, 25);

        List<MouvementStockResponseDTO> resultat =
                mouvementStockService.obtenirTousLesMouvements();

        assertFalse(resultat.isEmpty());

        assertTrue(
                resultat.stream().anyMatch(
                        m -> m.getStockDestinationId().equals(stockId)
                )
        );
    }

    // Test 7 : consulter les mouvements d'un stock
    @Test
    void obtenirMouvementsParStock_StockExistant_RetourneHistorique() {

        Long produitId = creerProduit();
        Long entrepotId = creerEntrepot("MVT-ENT-009");

        Long stockId = creerStock(produitId, entrepotId);

        effectuerEntree(stockId, 30);

        List<MouvementStockResponseDTO> resultat =
                mouvementStockService.obtenirMouvementsParStock(stockId);

        assertFalse(resultat.isEmpty());

        assertTrue(
                resultat.stream().allMatch(
                        m -> stockId.equals(m.getStockDestinationId())
                        || stockId.equals(m.getStockSourceId())
                )
        );
    }
}
