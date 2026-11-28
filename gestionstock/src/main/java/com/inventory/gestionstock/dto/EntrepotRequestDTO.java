
package com.inventory.gestionstock.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EntrepotRequestDTO {

    @NotBlank(message = "Le code est obligatoire")
    @Size(max = 30)
    private String code;

    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 150)
    private String nom;

    @Size(max = 255)
    private String adresse;

    @Size(max = 500)
    private String description;
}
