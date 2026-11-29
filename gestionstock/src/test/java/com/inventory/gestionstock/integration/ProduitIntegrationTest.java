
package com.inventory.gestionstock.integration;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.CategorieResponseDTO;
import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.FournisseurResponseDTO;
import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.ProduitResponseDTO;
import com.inventory.gestionstock.service.CategorieService;
import com.inventory.gestionstock.service.FournisseurService;
import com.inventory.gestionstock.service.ProduitService;

@SpringBootTest
@Transactional
class ProduitIntegrationTest {

    @Autowired
    private CategorieService categorieService;

    @Autowired
    private FournisseurService fournisseurService;

    @Autowired
    private ProduitService produitService;

    @Test
    void creerProduit_AvecCategorieEtFournisseur_EnregistreCorrectement() {

        // 1. Créer une catégorie
        CategorieRequestDTO categorieDTO = new CategorieRequestDTO();

        categorieDTO.setNom("Catégorie Integration Test");
        categorieDTO.setDescription(
                "Catégorie créée pour le test"
        );

        CategorieResponseDTO categorie =
                categorieService.ajouterCategorie(categorieDTO);

        // 2. Créer un fournisseur
        FournisseurRequestDTO fournisseurDTO =
                new FournisseurRequestDTO();

        fournisseurDTO.setNom("Fournisseur Integration Test");
        fournisseurDTO.setEmail("integration@test.com");
        fournisseurDTO.setTelephone("0612345678");
        fournisseurDTO.setAdresse("Casablanca");

        FournisseurResponseDTO fournisseur =
                fournisseurService.ajouterFournisseur(fournisseurDTO);

        // 3. Créer un produit
        ProduitRequestDTO produitDTO = new ProduitRequestDTO();

        produitDTO.setReference("PROD-TEST-001");
        produitDTO.setNom("Produit Integration Test");
        produitDTO.setDescription(
                "Produit créé pendant le test"
        );
        produitDTO.setPrixUnitaire(
                new BigDecimal("150.00")
        );
        produitDTO.setCategorieId(categorie.getId());
        produitDTO.setFournisseurId(fournisseur.getId());

        // 4. Enregistrer le produit
        ProduitResponseDTO produit =
                produitService.ajouterProduit(produitDTO);

        // 5. Vérifier les informations du produit
        assertNotNull(produit);
        assertNotNull(produit.getId());

        assertEquals(
                "PROD-TEST-001",
                produit.getReference()
        );

        assertEquals(
                "Produit Integration Test",
                produit.getNom()
        );

        assertEquals(
                new BigDecimal("150.00"),
                produit.getPrixUnitaire()
        );

        // 6. Vérifier les relations
        assertEquals(
                categorie.getId(),
                produit.getCategorieId()
        );

        assertEquals(
                fournisseur.getId(),
                produit.getFournisseurId()
        );


        // 7. Consulter le produit enregistré depuis la base de données
        ProduitResponseDTO produitRecupere =
        produitService.obtenirProduitParId(produit.getId());

        // 8. Vérifier les données récupérées
        assertNotNull(produitRecupere);

        assertEquals(produit.getId(), produitRecupere.getId());

        assertEquals(
                "PROD-TEST-001",
                produitRecupere.getReference()
        );

        assertEquals(
                "Produit Integration Test",
                produitRecupere.getNom()
        );

        assertEquals(
                new BigDecimal("150.00"),
                produitRecupere.getPrixUnitaire()
        );

    }
}
