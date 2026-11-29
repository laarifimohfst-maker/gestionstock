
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
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.argThat;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.inventory.gestionstock.dto.MouvementStockRequestDTO;
import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.entity.Stock;
import com.inventory.gestionstock.enums.TypeMouvement;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.MouvementStockMapper;
import com.inventory.gestionstock.repository.MouvementStockRepository;
import com.inventory.gestionstock.repository.StockRepository;

@ExtendWith(MockitoExtension.class)
class MouvementStockServiceTest {

    @Mock
    private StockRepository stockRepository;

    @Mock
    private MouvementStockRepository mouvementRepository;

    @Mock
    private MouvementStockMapper mouvementMapper;

    @InjectMocks
    private MouvementStockService mouvementStockService;

    private Produit produit;
    private Produit autreProduit;

    private Entrepot entrepot1;
    private Entrepot entrepot2;

    private Stock stockSource;
    private Stock stockDestination;

    private MouvementStockRequestDTO dto;
    private MouvementStockResponseDTO response;

    @BeforeEach
    void setUp() {

        produit = new Produit();
        produit.setId(1L);
        produit.setNom("Clavier");
        produit.setActif(true);

        autreProduit = new Produit();
        autreProduit.setId(2L);
        autreProduit.setNom("Souris");
        autreProduit.setActif(true);

        entrepot1 = new Entrepot();
        entrepot1.setId(1L);
        entrepot1.setNom("Entrepôt A");
        entrepot1.setActif(true);

        entrepot2 = new Entrepot();
        entrepot2.setId(2L);
        entrepot2.setNom("Entrepôt B");
        entrepot2.setActif(true);

        stockSource = new Stock();
        stockSource.setId(1L);
        stockSource.setProduit(produit);
        stockSource.setEntrepot(entrepot1);
        stockSource.setQuantiteDisponible(100);

        stockDestination = new Stock();
        stockDestination.setId(2L);
        stockDestination.setProduit(produit);
        stockDestination.setEntrepot(entrepot2);
        stockDestination.setQuantiteDisponible(20);

        dto = new MouvementStockRequestDTO();
        dto.setQuantite(10);
        dto.setMotif("Test unitaire");

        response = mock(MouvementStockResponseDTO.class);
    }

    // Test 1 : entrée réussie
    @Test
    void effectuerMouvement_Entree_QuantiteAugmentee() {

        dto.setType(TypeMouvement.ENTREE);
        dto.setStockDestinationId(2L);

        when(stockRepository.trouverEtVerrouillerParId(2L))
                .thenReturn(Optional.of(stockDestination));

        when(mouvementRepository.saveAndFlush(any(MouvementStock.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(mouvementMapper.toResponseDTO(any(MouvementStock.class)))
                .thenReturn(response);

        MouvementStockResponseDTO resultat =
                mouvementStockService.effectuerMouvement(dto);

        assertSame(response, resultat);
        assertEquals(30, stockDestination.getQuantiteDisponible());

        verify(mouvementRepository).saveAndFlush(argThat(m ->
                m.getType() == TypeMouvement.ENTREE
                && m.getQuantite() == 10
                && m.getQuantiteDestinationAvant() == 20
                && m.getQuantiteDestinationApres() == 30
        ));
    }

    // Test 2 : entrée avec stock source interdit
    @Test
    void effectuerMouvement_EntreeAvecStockSource_DeclencheException() {

        dto.setType(TypeMouvement.ENTREE);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verifyNoInteractions(stockRepository);
        verifyNoInteractions(mouvementRepository);
    }

    // Test 3 : stock destination inexistant
    @Test
    void effectuerMouvement_EntreeStockInexistant_DeclencheException() {

        dto.setType(TypeMouvement.ENTREE);
        dto.setStockDestinationId(99L);

        when(stockRepository.trouverEtVerrouillerParId(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );
    }

    // Test 4 : sortie réussie
    @Test
    void effectuerMouvement_Sortie_QuantiteDiminuee() {

        dto.setType(TypeMouvement.SORTIE);
        dto.setStockSourceId(1L);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        when(mouvementRepository.saveAndFlush(any(MouvementStock.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(mouvementMapper.toResponseDTO(any(MouvementStock.class)))
                .thenReturn(response);

        MouvementStockResponseDTO resultat =
                mouvementStockService.effectuerMouvement(dto);

        assertSame(response, resultat);
        assertEquals(90, stockSource.getQuantiteDisponible());

        verify(mouvementRepository).saveAndFlush(argThat(m ->
                m.getType() == TypeMouvement.SORTIE
                && m.getQuantiteSourceAvant() == 100
                && m.getQuantiteSourceApres() == 90
        ));
    }

    // Test 5 : sortie avec destination interdite
    @Test
    void effectuerMouvement_SortieAvecDestination_DeclencheException() {

        dto.setType(TypeMouvement.SORTIE);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verifyNoInteractions(stockRepository);
    }

    // Test 6 : quantité insuffisante
    @Test
    void effectuerMouvement_SortieStockInsuffisant_DeclencheException() {

        dto.setType(TypeMouvement.SORTIE);
        dto.setStockSourceId(1L);
        dto.setQuantite(150);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        assertEquals(100, stockSource.getQuantiteDisponible());

        verify(mouvementRepository, never())
                .saveAndFlush(any(MouvementStock.class));
    }

    // Test 7 : transfert réussi
    @Test
    void effectuerMouvement_Transfert_StocksMisAJour() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        when(stockRepository.trouverEtVerrouillerParId(2L))
                .thenReturn(Optional.of(stockDestination));

        when(mouvementRepository.saveAndFlush(any(MouvementStock.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(mouvementMapper.toResponseDTO(any(MouvementStock.class)))
                .thenReturn(response);

        MouvementStockResponseDTO resultat =
                mouvementStockService.effectuerMouvement(dto);

        assertSame(response, resultat);

        assertEquals(90, stockSource.getQuantiteDisponible());
        assertEquals(30, stockDestination.getQuantiteDisponible());

        verify(mouvementRepository).saveAndFlush(argThat(m ->
                m.getType() == TypeMouvement.TRANSFERT
                && m.getQuantiteSourceAvant() == 100
                && m.getQuantiteSourceApres() == 90
                && m.getQuantiteDestinationAvant() == 20
                && m.getQuantiteDestinationApres() == 30
        ));
    }

    // Test 8 : transfert sans source
    @Test
    void effectuerMouvement_TransfertSansSource_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockDestinationId(2L);

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verifyNoInteractions(stockRepository);
    }

    // Test 9 : transfert sans destination
    @Test
    void effectuerMouvement_TransfertSansDestination_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verifyNoInteractions(stockRepository);
    }

    // Test 10 : transfert vers le même stock
    @Test
    void effectuerMouvement_TransfertMemeStock_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(1L);

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verifyNoInteractions(stockRepository);
    }

    // Test 11 : transfert entre produits différents
    @Test
    void effectuerMouvement_ProduitsDifferents_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);

        stockDestination.setProduit(autreProduit);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        when(stockRepository.trouverEtVerrouillerParId(2L))
                .thenReturn(Optional.of(stockDestination));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        assertEquals(100, stockSource.getQuantiteDisponible());
        assertEquals(20, stockDestination.getQuantiteDisponible());

        verify(mouvementRepository, never())
                .saveAndFlush(any(MouvementStock.class));
    }

    // Test 12 : transfert entre entrepôts identiques
    @Test
    void effectuerMouvement_MemeEntrepot_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);

        entrepot2.setId(1L);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        when(stockRepository.trouverEtVerrouillerParId(2L))
                .thenReturn(Optional.of(stockDestination));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );
    }

    // Test 13 : stock source insuffisant lors du transfert
    @Test
    void effectuerMouvement_TransfertStockInsuffisant_DeclencheException() {

        dto.setType(TypeMouvement.TRANSFERT);
        dto.setStockSourceId(1L);
        dto.setStockDestinationId(2L);
        dto.setQuantite(150);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        when(stockRepository.trouverEtVerrouillerParId(2L))
                .thenReturn(Optional.of(stockDestination));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        assertEquals(100, stockSource.getQuantiteDisponible());
        assertEquals(20, stockDestination.getQuantiteDisponible());

        verify(mouvementRepository, never())
                .saveAndFlush(any(MouvementStock.class));
    }

    // Test 14 : produit désactivé
    @Test
    void effectuerMouvement_ProduitDesactive_DeclencheException() {

        dto.setType(TypeMouvement.SORTIE);
        dto.setStockSourceId(1L);

        produit.setActif(false);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verify(mouvementRepository, never())
                .saveAndFlush(any(MouvementStock.class));
    }

    // Test 15 : entrepôt désactivé
    @Test
    void effectuerMouvement_EntrepotDesactive_DeclencheException() {

        dto.setType(TypeMouvement.SORTIE);
        dto.setStockSourceId(1L);

        entrepot1.setActif(false);

        when(stockRepository.trouverEtVerrouillerParId(1L))
                .thenReturn(Optional.of(stockSource));

        assertThrows(
                BusinessException.class,
                () -> mouvementStockService.effectuerMouvement(dto)
        );

        verify(mouvementRepository, never())
                .saveAndFlush(any(MouvementStock.class));
    }

    // Test 16 : consulter tous les mouvements
    @Test
    void obtenirTousLesMouvements_RetourneListe() {

        MouvementStock mouvement = new MouvementStock();

        when(mouvementRepository.findAllByOrderByDateMouvementDesc())
                .thenReturn(List.of(mouvement));

        when(mouvementMapper.toResponseDTO(mouvement))
                .thenReturn(response);

        List<MouvementStockResponseDTO> resultat =
                mouvementStockService.obtenirTousLesMouvements();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 17 : consulter les mouvements d'un stock
    @Test
    void obtenirMouvementsParStock_StockExistant_RetourneListe() {

        MouvementStock mouvement = new MouvementStock();

        when(stockRepository.existsById(1L))
                .thenReturn(true);

        when(mouvementRepository
                .findByStockSource_IdOrStockDestination_IdOrderByDateMouvementDesc(
                        1L, 1L))
                .thenReturn(List.of(mouvement));

        when(mouvementMapper.toResponseDTO(mouvement))
                .thenReturn(response);

        List<MouvementStockResponseDTO> resultat =
                mouvementStockService.obtenirMouvementsParStock(1L);

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 18 : stock inexistant dans l'historique
    @Test
    void obtenirMouvementsParStock_StockInexistant_DeclencheException() {

        when(stockRepository.existsById(99L))
                .thenReturn(false);

        assertThrows(
                ResourceNotFoundException.class,
                () -> mouvementStockService.obtenirMouvementsParStock(99L)
        );

        verify(mouvementRepository, never())
                .findByStockSource_IdOrStockDestination_IdOrderByDateMouvementDesc(
                        anyLong(), anyLong()
                );
    }
}
