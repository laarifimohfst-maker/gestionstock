package com.inventory.gestionstock.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FournisseurRequestDTO {

    @NotBlank(message = "Le nom du fournisseur est obligatoire")
    @Size(
        max = 150,
        message = "Le nom ne doit pas dépasser 150 caractères"
    )
    private String nom;

    @Email(message = "L'adresse email est invalide")
    @Size(
        max = 150,
        message = "L'email ne doit pas dépasser 150 caractères"
    )
    private String email;

    @Size(
        max = 30,
        message = "Le téléphone ne doit pas dépasser 30 caractères"
    )
    private String telephone;

    @Size(
        max = 150,
        message = "L'adresse ne doit pas dépasser 150 caractères"
    )
    private String adresse;
}