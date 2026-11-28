
package com.inventory.gestionstock.dto;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ProduitResponseDTO {

    private Long id;
    private String reference;
    private String nom;
    private String description;
    private BigDecimal prixUnitaire;
    private boolean actif;

    private Long categorieId;
    private String categorieNom;

    private Long fournisseurId;
    private String fournisseurNom;
}
