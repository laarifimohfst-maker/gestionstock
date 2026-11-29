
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

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.CategorieResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.CategorieMapper;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

@ExtendWith(MockitoExtension.class)
class CategorieServiceTest {

    @Mock
    private CategorieRepository categorieRepository;

    @Mock
    private ProduitRepository produitRepository;

    @Mock
    private CategorieMapper categorieMapper;

    @InjectMocks
    private CategorieService categorieService;

    private Categorie categorie;
    private CategorieRequestDTO dto;
    private CategorieResponseDTO response;

    @BeforeEach
    void setUp() {

        categorie = new Categorie();
        categorie.setId(1L);
        categorie.setNom("Informatique");
        categorie.setDescription("Produits informatiques");

        dto = new CategorieRequestDTO();
        dto.setNom("Informatique");
        dto.setDescription("Produits informatiques");

        response = mock(CategorieResponseDTO.class);
    }

    // Test 1 : consulter toutes les catégories
    @Test
    void obtenirToutesLesCategories_RetourneListe() {

        when(categorieRepository.findAll())
                .thenReturn(List.of(categorie));

        when(categorieMapper.toResponseDTO(categorie))
                .thenReturn(response);

        List<CategorieResponseDTO> resultat =
                categorieService.obtenirToutesLesCategories();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 2 : consulter une catégorie existante
    @Test
    void obtenirCategorieParId_CategorieExistante_RetourneCategorie() {

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(categorieMapper.toResponseDTO(categorie))
                .thenReturn(response);

        CategorieResponseDTO resultat =
                categorieService.obtenirCategorieParId(1L);

        assertSame(response, resultat);
    }

    // Test 3 : catégorie introuvable
    @Test
    void obtenirCategorieParId_CategorieInexistante_DeclencheException() {

        when(categorieRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> categorieService.obtenirCategorieParId(99L)
        );
    }

    // Test 4 : ajouter une catégorie
    @Test
    void ajouterCategorie_DonneesValides_CreeCategorie() {

        when(categorieRepository.existsByNom("Informatique"))
                .thenReturn(false);

        when(categorieMapper.toEntity(dto))
                .thenReturn(categorie);

        when(categorieRepository.save(categorie))
                .thenReturn(categorie);

        when(categorieMapper.toResponseDTO(categorie))
                .thenReturn(response);

        CategorieResponseDTO resultat =
                categorieService.ajouterCategorie(dto);

        assertSame(response, resultat);

        verify(categorieRepository).save(categorie);
    }

    // Test 5 : nom déjà utilisé
    @Test
    void ajouterCategorie_NomExistant_DeclencheException() {

        when(categorieRepository.existsByNom("Informatique"))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> categorieService.ajouterCategorie(dto)
        );

        verify(categorieRepository, never())
                .save(any(Categorie.class));
    }

    // Test 6 : modifier une catégorie
    @Test
    void modifierCategorie_DonneesValides_ModifieCategorie() {

        dto.setNom("Électronique");
        dto.setDescription("Produits électroniques");

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(categorieRepository.existsByNomAndIdNot(
                "Électronique", 1L))
                .thenReturn(false);

        when(categorieMapper.toResponseDTO(categorie))
                .thenReturn(response);

        CategorieResponseDTO resultat =
                categorieService.modifierCategorie(1L, dto);

        assertSame(response, resultat);
        assertEquals("Électronique", categorie.getNom());
        assertEquals(
                "Produits électroniques",
                categorie.getDescription()
        );
    }

    // Test 7 : nom déjà utilisé par une autre catégorie
    @Test
    void modifierCategorie_NomDejaUtilise_DeclencheException() {

        dto.setNom("Électronique");

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(categorieRepository.existsByNomAndIdNot(
                "Électronique", 1L))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> categorieService.modifierCategorie(1L, dto)
        );
    }

    // Test 8 : catégorie introuvable lors de la modification
    @Test
    void modifierCategorie_CategorieInexistante_DeclencheException() {

        when(categorieRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> categorieService.modifierCategorie(99L, dto)
        );
    }

    // Test 9 : supprimer une catégorie sans produits associés
    @Test
    void supprimerCategorie_SansProduits_SupprimeCategorie() {

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(produitRepository.existsByCategorie_Id(1L))
                .thenReturn(false);

        categorieService.supprimerCategorie(1L);

        verify(categorieRepository).delete(categorie);
    }

    // Test 10 : empêcher la suppression d'une catégorie utilisée
    @Test
    void supprimerCategorie_AvecProduits_DeclencheException() {

        when(categorieRepository.findById(1L))
                .thenReturn(Optional.of(categorie));

        when(produitRepository.existsByCategorie_Id(1L))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> categorieService.supprimerCategorie(1L)
        );

        verify(categorieRepository, never())
                .delete(any(Categorie.class));
    }

    // Test 11 : catégorie introuvable lors de la suppression
    @Test
    void supprimerCategorie_CategorieInexistante_DeclencheException() {

        when(categorieRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> categorieService.supprimerCategorie(99L)
        );

        verify(categorieRepository, never())
                .delete(any(Categorie.class));
    }
}
