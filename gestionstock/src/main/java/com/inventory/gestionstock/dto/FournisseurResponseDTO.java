package com.inventory.gestionstock.dto;


import lombok.Builder;
import lombok.Getter;

@Getter 
@Builder 
public class FournisseurResponseDTO {
    
    private Long id;
    private String nom;
    private String email;
    private String telephone;
    private String adresse;

}
