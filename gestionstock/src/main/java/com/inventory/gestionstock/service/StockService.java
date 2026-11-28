
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class StockService {

    private final StockRepository stockRepository;
    private final ProduitRepository produitRepository;
    private final EntrepotRepository entrepotRepository;
    private final StockMapper stockMapper;

    // Consulter tous les stocks
    @Transactional(readOnly = true)
    public List<StockResponseDTO> obtenirTousLesStocks() {

        return stockRepository.findAll()
                .stream()
                .map(stockMapper::toResponseDTO)
                .toList();
    }

    // Consulter un stock par ID
    @Transactional(readOnly = true)
    public StockResponseDTO obtenirStockParId(Long id) {

        Stock stock = trouverStock(id);

        return stockMapper.toResponseDTO(stock);
    }

    // Consulter les stocks d'un produit
    @Transactional(readOnly = true)
    public List<StockResponseDTO> obtenirStocksParProduit(
            Long produitId) {

        if (!produitRepository.existsById(produitId)) {
            throw new ResourceNotFoundException(
                    "Produit introuvable : " + produitId
            );
        }

        return stockRepository.findByProduit_Id(produitId)
                .stream()
                .map(stockMapper::toResponseDTO)
                .toList();
    }

    // Consulter les stocks d'un entrepôt
    @Transactional(readOnly = true)
    public List<StockResponseDTO> obtenirStocksParEntrepot(
            Long entrepotId) {

        if (!entrepotRepository.existsById(entrepotId)) {
            throw new ResourceNotFoundException(
                    "Entrepôt introuvable : " + entrepotId
            );
        }

        return stockRepository.findByEntrepot_Id(entrepotId)
                .stream()
                .map(stockMapper::toResponseDTO)
                .toList();
    }

    // Créer un enregistrement de stock
    public StockResponseDTO creerStock(StockRequestDTO dto) {

        Produit produit = produitRepository.findById(dto.getProduitId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Produit introuvable : " + dto.getProduitId()
                        )
                );

        Entrepot entrepot = entrepotRepository.findById(dto.getEntrepotId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Entrepôt introuvable : " + dto.getEntrepotId()
                        )
                );

        if (!produit.isActif()) {
            throw new BusinessException(
                    "Impossible de créer un stock pour un produit désactivé."
            );
        }

        if (!entrepot.isActif()) {
            throw new BusinessException(
                    "Impossible de créer un stock dans un entrepôt désactivé."
            );
        }

        if (stockRepository.existsByProduit_IdAndEntrepot_Id(
                dto.getProduitId(), dto.getEntrepotId())) {

            throw new BusinessException(
                    "Un enregistrement de stock existe déjà "
                    + "pour ce produit dans cet entrepôt."
            );
        }

        Stock stock = new Stock();

        stock.setProduit(produit);
        stock.setEntrepot(entrepot);

        // La quantité initiale est toujours égale à zéro
        stock.setQuantiteDisponible(0);

        stock.setSeuilMinimal(dto.getSeuilMinimal());

        Stock stockEnregistre = stockRepository.save(stock);

        return stockMapper.toResponseDTO(stockEnregistre);
    }

    // Modifier le seuil minimal
    public StockResponseDTO modifierSeuilMinimal(
            Long id,
            StockSeuilRequestDTO dto) {

        Stock stock = trouverStock(id);

        stock.setSeuilMinimal(dto.getSeuilMinimal());

        return stockMapper.toResponseDTO(stock);
    }

    // Méthode privée de recherche
    private Stock trouverStock(Long id) {

        return stockRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Enregistrement de stock introuvable : " + id
                        )
                );
    }
}
