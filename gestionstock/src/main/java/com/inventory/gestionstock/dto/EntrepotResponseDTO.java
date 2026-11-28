
package com.inventory.gestionstock.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class EntrepotResponseDTO {

    private Long id;
    private String code;
    private String nom;
    private String adresse;
    private String description;
    private boolean actif;
}
