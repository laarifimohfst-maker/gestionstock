
package com.inventory.gestionstock.dto;

import java.time.LocalDateTime;

import com.inventory.gestionstock.enums.TypeMouvement;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MouvementStockResponseDTO {

    private Long id;

    private TypeMouvement type;

    private Integer quantite;

    private Long stockSourceId;
    private String entrepotSource;

    private Long stockDestinationId;
    private String entrepotDestination;

    private Integer quantiteSourceAvant;
    private Integer quantiteSourceApres;

    private Integer quantiteDestinationAvant;
    private Integer quantiteDestinationApres;

    private String motif;

    private LocalDateTime dateMouvement;
}
