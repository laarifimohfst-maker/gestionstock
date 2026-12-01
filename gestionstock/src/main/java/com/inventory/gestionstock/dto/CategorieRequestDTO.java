
package com.inventory.gestionstock.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategorieRequestDTO {

    @NotBlank(
        message = "Le nom de la catégorie est obligatoire"
    )
    @Size(
        max = 60,
        message = "Le nom ne doit pas dépasser 60 caractères"
    )
    private String nom;

    @Size(
        max = 500,
        message = "La description ne doit pas dépasser 500 caractères"
    )
    private String description;
}
