
package com.inventory.gestionstock.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.EntrepotResponseDTO;
import com.inventory.gestionstock.service.EntrepotService;

@SpringBootTest
@Transactional
class EntrepotIntegrationTest {

    @Autowired
    private EntrepotService entrepotService;

    // Test 1 : création d'un entrepôt
    @Test
    void creerEntrepot_DonneesValides_EnregistreCorrectement() {

        EntrepotRequestDTO dto = new EntrepotRequestDTO();

        dto.setCode("ENT-TEST-001");
        dto.setNom("Entrepôt Integration Test");
        dto.setAdresse("Casablanca");
        dto.setDescription("Entrepôt créé pour le test");

        EntrepotResponseDTO resultat =
                entrepotService.ajouterEntrepot(dto);

        assertNotNull(resultat);
        assertNotNull(resultat.getId());

        assertEquals("ENT-TEST-001", resultat.getCode());
        assertEquals("Entrepôt Integration Test", resultat.getNom());
        assertEquals("Casablanca", resultat.getAdresse());
        assertEquals(
                "Entrepôt créé pour le test",
                resultat.getDescription()
        );

        assertTrue(resultat.isActif());
    }

    // Test 2 : consultation d'un entrepôt
    @Test
    void obtenirEntrepotParId_EntrepotExistant_RetourneEntrepot() {

        EntrepotRequestDTO dto = new EntrepotRequestDTO();

        dto.setCode("ENT-TEST-002");
        dto.setNom("Entrepôt Test 2");
        dto.setAdresse("Rabat");
        dto.setDescription("Test consultation");

        EntrepotResponseDTO cree =
                entrepotService.ajouterEntrepot(dto);

        EntrepotResponseDTO resultat =
                entrepotService.obtenirEntrepotParId(cree.getId());

        assertNotNull(resultat);
        assertEquals(cree.getId(), resultat.getId());
        assertEquals("ENT-TEST-002", resultat.getCode());
        assertEquals("Entrepôt Test 2", resultat.getNom());
    }

    // Test 3 : modification d'un entrepôt
    @Test
    void modifierEntrepot_DonneesValides_ModifieCorrectement() {

        EntrepotRequestDTO creation = new EntrepotRequestDTO();

        creation.setCode("ENT-TEST-003");
        creation.setNom("Ancien nom");
        creation.setAdresse("Casablanca");
        creation.setDescription("Ancienne description");

        EntrepotResponseDTO cree =
                entrepotService.ajouterEntrepot(creation);

        EntrepotRequestDTO modification = new EntrepotRequestDTO();

        modification.setCode("ENT-TEST-003-MOD");
        modification.setNom("Nouvel entrepôt");
        modification.setAdresse("Rabat");
        modification.setDescription("Nouvelle description");

        EntrepotResponseDTO resultat =
                entrepotService.modifierEntrepot(
                        cree.getId(),
                        modification
                );

        assertEquals("ENT-TEST-003-MOD", resultat.getCode());
        assertEquals("Nouvel entrepôt", resultat.getNom());
        assertEquals("Rabat", resultat.getAdresse());
        assertEquals(
                "Nouvelle description",
                resultat.getDescription()
        );
    }

    // Test 4 : désactivation d'un entrepôt
    @Test
    void desactiverEntrepot_EntrepotActif_DesactiveCorrectement() {

        EntrepotRequestDTO dto = new EntrepotRequestDTO();

        dto.setCode("ENT-TEST-004");
        dto.setNom("Entrepôt à désactiver");

        EntrepotResponseDTO cree =
                entrepotService.ajouterEntrepot(dto);

        entrepotService.desactiverEntrepot(cree.getId());

        EntrepotResponseDTO resultat =
                entrepotService.obtenirEntrepotParId(cree.getId());

        assertFalse(resultat.isActif());
    }

    // Test 5 : réactivation d'un entrepôt
    @Test
    void reactiverEntrepot_EntrepotDesactive_ReactiveCorrectement() {

        EntrepotRequestDTO dto = new EntrepotRequestDTO();

        dto.setCode("ENT-TEST-005");
        dto.setNom("Entrepôt à réactiver");

        EntrepotResponseDTO cree =
                entrepotService.ajouterEntrepot(dto);

        entrepotService.desactiverEntrepot(cree.getId());

        entrepotService.reactiverEntrepot(cree.getId());

        EntrepotResponseDTO resultat =
                entrepotService.obtenirEntrepotParId(cree.getId());

        assertTrue(resultat.isActif());
    }
}
