
package com.inventory.gestionstock.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StockRequestDTO {

    @NotNull(message = "Le produit est obligatoire")
    private Long produitId;

    @NotNull(message = "L'entrepôt est obligatoire")
    private Long entrepotId;

    @NotNull(message = "Le seuil minimal est obligatoire")
    @PositiveOrZero(message = "Le seuil minimal doit être positif ou nul")
    private Integer seuilMinimal;
}
