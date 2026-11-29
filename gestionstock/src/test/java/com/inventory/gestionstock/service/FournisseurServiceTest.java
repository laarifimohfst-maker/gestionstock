
package com.inventory.gestionstock.service;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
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

import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.FournisseurResponseDTO;
import com.inventory.gestionstock.entity.Fournisseur;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.FournisseurMapper;
import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

@ExtendWith(MockitoExtension.class)
class FournisseurServiceTest {

    @Mock
    private FournisseurRepository fournisseurRepository;

    @Mock
    private ProduitRepository produitRepository;

    @Mock
    private FournisseurMapper fournisseurMapper;

    @InjectMocks
    private FournisseurService fournisseurService;

    private Fournisseur fournisseur;
    private FournisseurRequestDTO dto;
    private FournisseurResponseDTO response;

    @BeforeEach
    void setUp() {

        fournisseur = new Fournisseur();
        fournisseur.setId(1L);
        fournisseur.setNom("Fournisseur Test");
        fournisseur.setEmail("contact@test.com");
        fournisseur.setTelephone("0612345678");
        fournisseur.setAdresse("Casablanca");

        dto = new FournisseurRequestDTO();
        dto.setNom("Fournisseur Test");
        dto.setEmail("contact@test.com");
        dto.setTelephone("0612345678");
        dto.setAdresse("Casablanca");

        response = mock(FournisseurResponseDTO.class);
    }

    // Test 1 : consulter tous les fournisseurs
    @Test
    void obtenirTousLesFournisseurs_RetourneListe() {

        when(fournisseurRepository.findAll())
                .thenReturn(List.of(fournisseur));

        when(fournisseurMapper.toResponseDTO(fournisseur))
                .thenReturn(response);

        List<FournisseurResponseDTO> resultat =
                fournisseurService.obtenirTousLesFournisseurs();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 2 : consulter un fournisseur existant
    @Test
    void obtenirFournisseurParId_FournisseurExistant_RetourneFournisseur() {

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(fournisseurMapper.toResponseDTO(fournisseur))
                .thenReturn(response);

        FournisseurResponseDTO resultat =
                fournisseurService.obtenirFournisseurParId(1L);

        assertSame(response, resultat);
    }

    // Test 3 : fournisseur introuvable
    @Test
    void obtenirFournisseurParId_FournisseurInexistant_DeclencheException() {

        when(fournisseurRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> fournisseurService.obtenirFournisseurParId(99L)
        );
    }

    // Test 4 : ajouter un fournisseur
    @Test
    void ajouterFournisseur_DonneesValides_CreeFournisseur() {

        when(fournisseurMapper.toEntity(dto))
                .thenReturn(fournisseur);

        when(fournisseurRepository.save(fournisseur))
                .thenReturn(fournisseur);

        when(fournisseurMapper.toResponseDTO(fournisseur))
                .thenReturn(response);

        FournisseurResponseDTO resultat =
                fournisseurService.ajouterFournisseur(dto);

        assertSame(response, resultat);

        verify(fournisseurRepository).save(fournisseur);
    }

    // Test 5 : modifier un fournisseur
    @Test
    void modifierFournisseur_DonneesValides_ModifieFournisseur() {

        dto.setNom("Nouveau Fournisseur");
        dto.setEmail("nouveau@test.com");
        dto.setTelephone("0698765432");
        dto.setAdresse("Rabat");

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(fournisseurMapper.toResponseDTO(fournisseur))
                .thenReturn(response);

        FournisseurResponseDTO resultat =
                fournisseurService.modifierFournisseur(1L, dto);

        assertSame(response, resultat);

        assertEquals("Nouveau Fournisseur", fournisseur.getNom());
        assertEquals("nouveau@test.com", fournisseur.getEmail());
        assertEquals("0698765432", fournisseur.getTelephone());
        assertEquals("Rabat", fournisseur.getAdresse());
    }

    // Test 6 : modifier un fournisseur inexistant
    @Test
    void modifierFournisseur_FournisseurInexistant_DeclencheException() {

        when(fournisseurRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> fournisseurService.modifierFournisseur(99L, dto)
        );
    }

    // Test 7 : supprimer un fournisseur sans produits associés
    @Test
    void supprimerFournisseur_SansProduits_SupprimeFournisseur() {

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(produitRepository.existsByFournisseur_Id(1L))
                .thenReturn(false);

        fournisseurService.supprimerFournisseur(1L);

        verify(fournisseurRepository).delete(fournisseur);
    }

    // Test 8 : empêcher la suppression d'un fournisseur utilisé
    @Test
    void supprimerFournisseur_AvecProduits_DeclencheException() {

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(produitRepository.existsByFournisseur_Id(1L))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> fournisseurService.supprimerFournisseur(1L)
        );

        verify(fournisseurRepository, never())
                .delete(any(Fournisseur.class));
    }

    // Test 9 : supprimer un fournisseur inexistant
    @Test
    void supprimerFournisseur_FournisseurInexistant_DeclencheException() {

        when(fournisseurRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> fournisseurService.supprimerFournisseur(99L)
        );

        verify(fournisseurRepository, never())
                .delete(any(Fournisseur.class));
    }
}
