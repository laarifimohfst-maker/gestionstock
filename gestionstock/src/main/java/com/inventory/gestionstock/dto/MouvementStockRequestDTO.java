package com.inventory.gestionstock.dto;

import com.inventory.gestionstock.enums.TypeMouvement;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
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

    @Positive(message = "Le stock source doit être valide")
    private Long stockSourceId;

    @Positive(message = "Le stock destination doit être valide")
    private Long stockDestinationId;

    @Size(
        max = 500,
        message = "Le motif ne doit pas dépasser 500 caractères"
    )
    private String motif;
}