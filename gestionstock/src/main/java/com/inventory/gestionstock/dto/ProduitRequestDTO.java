package com.inventory.gestionstock.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProduitRequestDTO {

    @NotBlank(message = "La référence est obligatoire")
    @Size(
        max = 60,
        message = "La référence ne doit pas dépasser 60 caractères"
    )
    private String reference;

    @NotBlank(message = "Le nom est obligatoire")
    @Size(
        max = 150,
        message = "Le nom ne doit pas dépasser 150 caractères"
    )
    private String nom;

    @Size(
        max = 1000,
        message = "La description ne doit pas dépasser 1000 caractères"
    )
    private String description;

    @NotNull(message = "Le prix est obligatoire")
    @DecimalMin(
        value = "0.0",
        message = "Le prix doit être positif ou nul"
    )
    @Digits(
        integer = 10,
        fraction = 2,
        message = "Le prix doit contenir au maximum 10 chiffres entiers et 2 décimales"
    )
    private BigDecimal prixUnitaire;

    @NotNull(message = "La catégorie est obligatoire")
    @Positive(message = "La catégorie est invalide")
    private Long categorieId;

    @NotNull(message = "Le fournisseur est obligatoire")
    @Positive(message = "Le fournisseur est invalide")
    private Long fournisseurId;
}