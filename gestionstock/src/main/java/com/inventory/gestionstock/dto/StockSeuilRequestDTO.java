
package com.inventory.gestionstock.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StockSeuilRequestDTO {

    @NotNull(message = "Le seuil minimal est obligatoire")
    @PositiveOrZero(message = "Le seuil minimal doit être positif ou nul")
    private Integer seuilMinimal;
}
