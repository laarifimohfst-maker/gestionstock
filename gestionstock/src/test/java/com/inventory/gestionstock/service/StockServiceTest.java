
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
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.inventory.gestionstock.dto.StockRequestDTO;
import com.inventory.gestionstock.dto.StockResponseDTO;
import com.inventory.gestionstock.dto.StockSeuilRequestDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.entity.Stock;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.StockMapper;
import com.inventory.gestionstock.repository.EntrepotRepository;
import com.inventory.gestionstock.repository.ProduitRepository;
import com.inventory.gestionstock.repository.StockRepository;

@ExtendWith(MockitoExtension.class)
class StockServiceTest {

    @Mock
    private StockRepository stockRepository;

    @Mock
    private ProduitRepository produitRepository;

    @Mock
    private EntrepotRepository entrepotRepository;

    @Mock
    private StockMapper stockMapper;

    @InjectMocks
    private StockService stockService;

    private Stock stock;
    private Produit produit;
    private Entrepot entrepot;
    private StockRequestDTO dto;
    private StockSeuilRequestDTO seuilDto;
    private StockResponseDTO response;

    @BeforeEach
    void setUp() {

        produit = new Produit();
        produit.setId(1L);
        produit.setReference("REF001");
        produit.setNom("Clavier");
        produit.setActif(true);

        entrepot = new Entrepot();
        entrepot.setId(1L);
        entrepot.setCode("ENT001");
        entrepot.setNom("Entrepôt principal");
        entrepot.setActif(true);

        stock = new Stock();
        stock.setId(1L);
        stock.setProduit(produit);
        stock.setEntrepot(entrepot);
        stock.setQuantiteDisponible(0);
        stock.setSeuilMinimal(10);

        dto = new StockRequestDTO();
        dto.setProduitId(1L);
        dto.setEntrepotId(1L);
        dto.setSeuilMinimal(10);

        seuilDto = new StockSeuilRequestDTO();
        seuilDto.setSeuilMinimal(20);

        response = mock(StockResponseDTO.class);
    }

    // Test 1 : consulter tous les stocks
    @Test
    void obtenirTousLesStocks_RetourneListe() {

        when(stockRepository.findAll())
                .thenReturn(List.of(stock));

        when(stockMapper.toResponseDTO(stock))
                .thenReturn(response);

        List<StockResponseDTO> resultat =
                stockService.obtenirTousLesStocks();

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 2 : consulter un stock existant
    @Test
    void obtenirStockParId_Existant_RetourneStock() {

        when(stockRepository.findById(1L))
                .thenReturn(Optional.of(stock));

        when(stockMapper.toResponseDTO(stock))
                .thenReturn(response);

        StockResponseDTO resultat =
                stockService.obtenirStockParId(1L);

        assertSame(response, resultat);
    }

    // Test 3 : stock inexistant
    @Test
    void obtenirStockParId_Inexistant_DeclencheException() {

        when(stockRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.obtenirStockParId(99L)
        );
    }

    // Test 4 : consulter les stocks d'un produit
    @Test
    void obtenirStocksParProduit_ProduitExistant_RetourneListe() {

        when(produitRepository.existsById(1L))
                .thenReturn(true);

        when(stockRepository.findByProduit_Id(1L))
                .thenReturn(List.of(stock));

        when(stockMapper.toResponseDTO(stock))
                .thenReturn(response);

        List<StockResponseDTO> resultat =
                stockService.obtenirStocksParProduit(1L);

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 5 : produit inexistant
    @Test
    void obtenirStocksParProduit_ProduitInexistant_DeclencheException() {

        when(produitRepository.existsById(99L))
                .thenReturn(false);

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.obtenirStocksParProduit(99L)
        );

        verify(stockRepository, never())
                .findByProduit_Id(anyLong());
    }

    // Test 6 : consulter les stocks d'un entrepôt
    @Test
    void obtenirStocksParEntrepot_EntrepotExistant_RetourneListe() {

        when(entrepotRepository.existsById(1L))
                .thenReturn(true);

        when(stockRepository.findByEntrepot_Id(1L))
                .thenReturn(List.of(stock));

        when(stockMapper.toResponseDTO(stock))
                .thenReturn(response);

        List<StockResponseDTO> resultat =
                stockService.obtenirStocksParEntrepot(1L);

        assertEquals(1, resultat.size());
        assertSame(response, resultat.get(0));
    }

    // Test 7 : entrepôt inexistant
    @Test
    void obtenirStocksParEntrepot_Inexistant_DeclencheException() {

        when(entrepotRepository.existsById(99L))
                .thenReturn(false);

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.obtenirStocksParEntrepot(99L)
        );

        verify(stockRepository, never())
                .findByEntrepot_Id(anyLong());
    }

    // Test 8 : créer un stock
    @Test
    void creerStock_DonneesValides_CreeStock() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        when(stockRepository.existsByProduit_IdAndEntrepot_Id(1L, 1L))
                .thenReturn(false);

        when(stockRepository.save(any(Stock.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(stockMapper.toResponseDTO(any(Stock.class)))
                .thenReturn(response);

        StockResponseDTO resultat =
                stockService.creerStock(dto);

        assertSame(response, resultat);

        verify(stockRepository).save(argThat(s ->
                s.getQuantiteDisponible() == 0
                && s.getSeuilMinimal() == 10
                && s.getProduit() == produit
                && s.getEntrepot() == entrepot
        ));
    }

    // Test 9 : produit inexistant lors de la création
    @Test
    void creerStock_ProduitInexistant_DeclencheException() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.creerStock(dto)
        );

        verify(stockRepository, never()).save(any(Stock.class));
    }

    // Test 10 : entrepôt inexistant lors de la création
    @Test
    void creerStock_EntrepotInexistant_DeclencheException() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.creerStock(dto)
        );

        verify(stockRepository, never()).save(any(Stock.class));
    }

    // Test 11 : produit désactivé
    @Test
    void creerStock_ProduitDesactive_DeclencheException() {

        produit.setActif(false);

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        assertThrows(
                BusinessException.class,
                () -> stockService.creerStock(dto)
        );

        verify(stockRepository, never()).save(any(Stock.class));
    }

    // Test 12 : entrepôt désactivé
    @Test
    void creerStock_EntrepotDesactive_DeclencheException() {

        entrepot.setActif(false);

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        assertThrows(
                BusinessException.class,
                () -> stockService.creerStock(dto)
        );

        verify(stockRepository, never()).save(any(Stock.class));
    }

    // Test 13 : stock déjà existant
    @Test
    void creerStock_StockDejaExistant_DeclencheException() {

        when(produitRepository.findById(1L))
                .thenReturn(Optional.of(produit));

        when(entrepotRepository.findById(1L))
                .thenReturn(Optional.of(entrepot));

        when(stockRepository.existsByProduit_IdAndEntrepot_Id(1L, 1L))
                .thenReturn(true);

        assertThrows(
                BusinessException.class,
                () -> stockService.creerStock(dto)
        );

        verify(stockRepository, never()).save(any(Stock.class));
    }

    // Test 14 : modifier le seuil minimal
    @Test
    void modifierSeuilMinimal_DonneesValides_ModifieSeuil() {

        when(stockRepository.findById(1L))
                .thenReturn(Optional.of(stock));

        when(stockMapper.toResponseDTO(stock))
                .thenReturn(response);

        StockResponseDTO resultat =
                stockService.modifierSeuilMinimal(1L, seuilDto);

        assertSame(response, resultat);
        assertEquals(20, stock.getSeuilMinimal());
    }

    // Test 15 : stock inexistant lors de la modification du seuil
    @Test
    void modifierSeuilMinimal_StockInexistant_DeclencheException() {

        when(stockRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> stockService.modifierSeuilMinimal(99L, seuilDto)
        );
    }
}
