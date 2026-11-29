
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

import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.ProduitResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
import com.inventory.gestionstock.entity.Fournisseur;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.ProduitMapper;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

@ExtendWith(MockitoExtension.class)
class ProduitServiceTest {

    @Mock
    private ProduitRepository produitRepository;

    @Mock
    private CategorieRepository categorieRepository;

    @Mock
    private FournisseurRepository fournisseurRepository;

    @Mock
    private ProduitMapper produitMapper;

    @InjectMocks
    private ProduitService produitService;

    private Produit produit;
    private Categorie categorie;
    private Fournisseur fournisseur;
    private ProduitRequestDTO dto;
    private ProduitResponseDTO response;

    @BeforeEach
    void setUp() {

        produit = new Produit();
        produit.setId(1L);
        produit.setReference("REF001");
        produit.setNom("Clavier");
        produit.setActif(true);

        categorie = new Categorie();
        fournisseur = new Fournisseur();

        dto = new ProduitRequestDTO();
        dto.setReference("REF001");
        dto.setNom("Clavier");
        dto.setCategorieId(1L);
        dto.setFournisseurId(1L);

        response = mock(ProduitResponseDTO.class);
    }

    // Test 1 : consulter tous les produits
    @Test
    void obtenirTousLesProduits_RetourneListe() {

        when(produitRepository.findAll())
                .thenReturn(List.of(produit));

        when(produitMapper.toResponseDTO(produit))
                .thenReturn(response);

        List<ProduitResponseDTO> resultat =
                produitService.obtenirTousLesProduits();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 2 : consulter un produit existant
    @Test
    void obtenirProduitParId_ProduitExistant_RetourneProduit() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(produitMapper.toResponseDTO(produit))
                .thenReturn(response);

        ProduitResponseDTO resultat =
                produitService.obtenirProduitParId(1L);

        assertSame(response, resultat);
    }

    // Test 3 : produit introuvable
    @Test
    void obtenirProduitParId_ProduitInexistant_DeclencheException() {

        when(produitRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> produitService.obtenirProduitParId(99L)
        );
    }

    // Test 4 : ajouter un produit
    @Test
    void ajouterProduit_DonneesValides_CreeProduit() {

        when(produitRepository.existsByReference("REF001"))
                .thenReturn(false);

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(produitMapper.toEntity(dto, categorie, fournisseur))
                .thenReturn(produit);

        when(produitRepository.save(produit))
                .thenReturn(produit);

        when(produitMapper.toResponseDTO(produit))
                .thenReturn(response);

        ProduitResponseDTO resultat =
                produitService.ajouterProduit(dto);

        assertSame(response, resultat);

        verify(produitRepository).save(produit);
    }

    // Test 5 : référence déjà utilisée
    @Test
    void ajouterProduit_ReferenceExistante_DeclencheException() {

        when(produitRepository.existsByReference("REF001"))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> produitService.ajouterProduit(dto)
        );

        verify(produitRepository, never())
                .save(any(Produit.class));
    }

    // Test 6 : catégorie inexistante
    @Test
    void ajouterProduit_CategorieInexistante_DeclencheException() {

        when(produitRepository.existsByReference("REF001"))
                .thenReturn(false);

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> produitService.ajouterProduit(dto)
        );
    }

    // Test 7 : fournisseur inexistant
    @Test
    void ajouterProduit_FournisseurInexistant_DeclencheException() {

        when(produitRepository.existsByReference("REF001"))
                .thenReturn(false);

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> produitService.ajouterProduit(dto)
        );
    }

    // Test 8 : modifier un produit
    @Test
    void modifierProduit_DonneesValides_ModifieProduit() {

        dto.setReference("REF002");
        dto.setNom("Clavier mécanique");

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(produitRepository.existsByReference("REF002"))
                .thenReturn(false);

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(fournisseurRepository.findById(1L))
                .thenReturn(Optional.of(fournisseur));

        when(produitMapper.toResponseDTO(produit))
                .thenReturn(response);

        ProduitResponseDTO resultat =
                produitService.modifierProduit(1L, dto);

        assertSame(response, resultat);
        assertEquals("REF002", produit.getReference());
        assertEquals("Clavier mécanique", produit.getNom());
        assertSame(categorie, produit.getCategorie());
        assertSame(fournisseur, produit.getFournisseur());
    }

    // Test 9 : désactiver un produit
    @Test
    void desactiverProduit_ProduitActif_DesactiveProduit() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        produitService.desactiverProduit(1L);

        assertFalse(produit.isActif());
    }

    // Test 10 : désactiver un produit déjà désactivé
    @Test
    void desactiverProduit_DejaDesactive_DeclencheException() {

        produit.setActif(false);

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        assertThrows(
                BusinessException.class,
                () -> produitService.desactiverProduit(1L)
        );
    }

    // Test 11 : activer un produit
    @Test
    void activerProduit_ProduitDesactive_ActiveProduit() {

        produit.setActif(false);

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        produitService.activerProduit(1L);

        assertTrue(produit.isActif());
    }

    // Test 12 : activer un produit déjà actif
    @Test
    void activerProduit_DejaActif_DeclencheException() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        assertThrows(
                BusinessException.class,
                () -> produitService.activerProduit(1L)
        );
    }
}
