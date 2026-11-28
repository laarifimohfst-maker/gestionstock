
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.StockResponseDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.entity.Stock;

@Component
public class StockMapper {

    // Entity vers ResponseDTO
    public StockResponseDTO toResponseDTO(Stock stock) {

        Produit produit = stock.getProduit();
        Entrepot entrepot = stock.getEntrepot();

        return StockResponseDTO.builder()
                .id(stock.getId())

                .produitId(produit.getId())
                .produitReference(produit.getReference())
                .produitNom(produit.getNom())

                .entrepotId(entrepot.getId())
                .entrepotCode(entrepot.getCode())
                .entrepotNom(entrepot.getNom())

                .quantiteDisponible(stock.getQuantiteDisponible())
                .seuilMinimal(stock.getSeuilMinimal())

                .stockFaible(
                    stock.getQuantiteDisponible()
                    < stock.getSeuilMinimal()
                )

                .dateMiseAJour(stock.getDateMiseAJour())
                .build();
    }
}
