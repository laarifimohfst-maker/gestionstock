
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.entity.MouvementStock;

@Component
public class MouvementStockMapper {

    public MouvementStockResponseDTO toResponseDTO(
            MouvementStock mouvement) {

        return MouvementStockResponseDTO.builder()

                .id(mouvement.getId())
                .type(mouvement.getType())
                .quantite(mouvement.getQuantite())

                .stockSourceId(
                    mouvement.getStockSource() != null
                    ? mouvement.getStockSource().getId()
                    : null
                )

                .entrepotSource(
                    mouvement.getStockSource() != null
                    ? mouvement.getStockSource()
                        .getEntrepot().getNom()
                    : null
                )

                .stockDestinationId(
                    mouvement.getStockDestination() != null
                    ? mouvement.getStockDestination().getId()
                    : null
                )

                .entrepotDestination(
                    mouvement.getStockDestination() != null
                    ? mouvement.getStockDestination()
                        .getEntrepot().getNom()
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
