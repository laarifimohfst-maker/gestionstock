
package com.inventory.gestionstock.service;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.EntrepotResponseDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.EntrepotMapper;
import com.inventory.gestionstock.repository.EntrepotRepository;

@ExtendWith(MockitoExtension.class)
class EntrepotServiceTest {

    @Mock
    private EntrepotRepository entrepotRepository;

    @Mock
    private EntrepotMapper entrepotMapper;

    @InjectMocks
    private EntrepotService entrepotService;

    private Entrepot entrepot;
    private EntrepotRequestDTO dto;
    private EntrepotResponseDTO response;

    @BeforeEach
    void setUp() {

        entrepot = new Entrepot();
        entrepot.setId(1L);
        entrepot.setCode("ENT001");
        entrepot.setNom("Entrepôt principal");
        entrepot.setAdresse("Casablanca");
        entrepot.setDescription("Entrepôt central");
        entrepot.setActif(true);

        dto = new EntrepotRequestDTO();
        dto.setCode("ENT001");
        dto.setNom("Entrepôt principal");
        dto.setAdresse("Casablanca");
        dto.setDescription("Entrepôt central");

        response = mock(EntrepotResponseDTO.class);
    }

    // Test 1 : consulter tous les entrepôts
    @Test
    void obtenirTousLesEntrepots_RetourneListe() {

        when(entrepotRepository.findAll())
                .thenReturn(List.of(entrepot));

        when(entrepotMapper.toResponseDTO(entrepot))
                .thenReturn(response);

        List<EntrepotResponseDTO> resultat =
                entrepotService.obtenirTousLesEntrepots();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 2 : consulter un entrepôt existant
    @Test
    void obtenirEntrepotParId_Existant_RetourneEntrepot() {

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        when(entrepotMapper.toResponseDTO(entrepot))
                .thenReturn(response);

        EntrepotResponseDTO resultat =
                entrepotService.obtenirEntrepotParId(1L);

        assertSame(response, resultat);
    }

    // Test 3 : entrepôt introuvable
    @Test
    void obtenirEntrepotParId_Inexistant_DeclencheException() {

        when(entrepotRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> entrepotService.obtenirEntrepotParId(99L)
        );
    }

    // Test 4 : ajouter un entrepôt
    @Test
    void ajouterEntrepot_DonneesValides_CreeEntrepot() {

        when(entrepotRepository.existsByCode("ENT001"))
                .thenReturn(false);

        when(entrepotMapper.toEntity(dto))
                .thenReturn(entrepot);

        when(entrepotRepository.save(entrepot))
                .thenReturn(entrepot);

        when(entrepotMapper.toResponseDTO(entrepot))
                .thenReturn(response);

        EntrepotResponseDTO resultat =
                entrepotService.ajouterEntrepot(dto);

        assertSame(response, resultat);

        verify(entrepotRepository).save(entrepot);
    }

    // Test 5 : code déjà utilisé
    @Test
    void ajouterEntrepot_CodeExistant_DeclencheException() {

        when(entrepotRepository.existsByCode("ENT001"))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> entrepotService.ajouterEntrepot(dto)
        );

        verify(entrepotRepository, never())
                .save(any(Entrepot.class));
    }

    // Test 6 : modifier un entrepôt
    @Test
    void modifierEntrepot_DonneesValides_ModifieEntrepot() {

        dto.setCode("ENT002");
        dto.setNom("Nouvel entrepôt");
        dto.setAdresse("Rabat");
        dto.setDescription("Nouvelle description");

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        when(entrepotRepository.existsByCodeAndIdNot(
                "ENT002", 1L))
                .thenReturn(false);

        when(entrepotMapper.toResponseDTO(entrepot))
                .thenReturn(response);

        EntrepotResponseDTO resultat =
                entrepotService.modifierEntrepot(1L, dto);

        assertSame(response, resultat);

        assertEquals("ENT002", entrepot.getCode());
        assertEquals("Nouvel entrepôt", entrepot.getNom());
        assertEquals("Rabat", entrepot.getAdresse());
        assertEquals("Nouvelle description",
                entrepot.getDescription());
    }

    // Test 7 : code déjà utilisé par un autre entrepôt
    @Test
    void modifierEntrepot_CodeExistant_DeclencheException() {

        dto.setCode("ENT002");

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        when(entrepotRepository.existsByCodeAndIdNot(
                "ENT002", 1L))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> entrepotService.modifierEntrepot(1L, dto)
        );
    }

    // Test 8 : modifier un entrepôt désactivé
    @Test
    void modifierEntrepot_Desactive_DeclencheException() {

        entrepot.setActif(false);

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        assertThrows(
                BusinessException.class,
                () -> entrepotService.modifierEntrepot(1L, dto)
        );
    }

    // Test 9 : désactiver un entrepôt
    @Test
    void desactiverEntrepot_Actif_DesactiveEntrepot() {

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        entrepotService.desactiverEntrepot(1L);

        assertFalse(entrepot.isActif());
    }

    // Test 10 : désactiver un entrepôt déjà désactivé
    @Test
    void desactiverEntrepot_DejaDesactive_DeclencheException() {

        entrepot.setActif(false);

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        assertThrows(
                BusinessException.class,
                () -> entrepotService.desactiverEntrepot(1L)
        );
    }

    // Test 11 : réactiver un entrepôt
    @Test
    void reactiverEntrepot_Desactive_ReactiveEntrepot() {

        entrepot.setActif(false);

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        entrepotService.reactiverEntrepot(1L);

        assertTrue(entrepot.isActif());
    }

    // Test 12 : réactiver un entrepôt déjà actif
    @Test
    void reactiverEntrepot_DejaActif_DeclencheException() {

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        assertThrows(
                BusinessException.class,
                () -> entrepotService.reactiverEntrepot(1L)
        );
    }
}
