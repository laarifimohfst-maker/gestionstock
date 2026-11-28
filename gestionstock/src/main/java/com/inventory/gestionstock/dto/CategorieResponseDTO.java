
package com.inventory.gestionstock.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CategorieResponseDTO {

    private Long id;
    private String nom;
    private String description;
}
