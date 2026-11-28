
package com.inventory.gestionstock.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class StockResponseDTO {

    private Long id;

    private Long produitId;
    private String produitReference;
    private String produitNom;

    private Long entrepotId;
    private String entrepotCode;
    private String entrepotNom;

    private Integer quantiteDisponible;
    private Integer seuilMinimal;

    private boolean stockFaible;

    private LocalDateTime dateMiseAJour;
}
