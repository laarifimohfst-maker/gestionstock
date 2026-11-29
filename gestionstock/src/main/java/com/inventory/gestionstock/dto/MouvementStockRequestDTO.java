
package com.inventory.gestionstock.dto;

import com.inventory.gestionstock.enums.TypeMouvement;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MouvementStockRequestDTO {

    @NotNull(message = "Le type de mouvement est obligatoire")
    private TypeMouvement type;

    @NotNull(message = "La quantité est obligatoire")
    @Positive(message = "La quantité doit être strictement positive")
    private Integer quantite;

    private Long stockSourceId;

    private Long stockDestinationId;

    private String motif;
}
