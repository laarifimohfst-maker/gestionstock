package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.entity.Stock;

@Component
public class MouvementStockMapper {

    public MouvementStockResponseDTO toResponseDTO(
            MouvementStock mouvement) {

        Stock source = mouvement.getStockSource();
        Stock destination = mouvement.getStockDestination();

        Stock stockReference = source != null
                ? source
                : destination;

        Produit produit = stockReference != null
                ? stockReference.getProduit()
                : null;

        return MouvementStockResponseDTO.builder()

                .id(mouvement.getId())
                .type(mouvement.getType())
                .quantite(mouvement.getQuantite())

                .produitId(
                    produit != null ? produit.getId() : null
                )

                .produitReference(
                    produit != null ? produit.getReference() : null
                )

                .produitNom(
                    produit != null ? produit.getNom() : null
                )

                .stockSourceId(
                    source != null ? source.getId() : null
                )

                .entrepotSource(
                    source != null
                        ? source.getEntrepot().getNom()
                        : null
                )

                .stockDestinationId(
                    destination != null
                        ? destination.getId()
                        : null
                )

                .entrepotDestination(
                    destination != null
                        ? destination.getEntrepot().getNom()
                        : null
                )

                .quantiteSourceAvant(
                    mouvement.getQuantiteSourceAvant()
                )

                .quantiteSourceApres(
                    mouvement.getQuantiteSourceApres()
                )

                .quantiteDestinationAvant(
                    mouvement.getQuantiteDestinationAvant()
                )

                .quantiteDestinationApres(
                    mouvement.getQuantiteDestinationApres()
                )

                .motif(mouvement.getMotif())

                .dateMouvement(mouvement.getDateMouvement())

                .build();
    }
}