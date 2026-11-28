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
    @Size(max = 150)
    private String nom;

    @Email(message = "L'adresse email est invalide")
    @Size(max = 150)
    private String email;

    @Size(max = 30)
    private String telephone;

    @Size(max = 255)
    private String adresse;

}
