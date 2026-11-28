
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.CategorieResponseDTO;
import com.inventory.gestionstock.entity.Categorie;

@Component
public class CategorieMapper {

    // Convertir RequestDTO en Entity
    public Categorie toEntity(CategorieRequestDTO dto) {

        Categorie categorie = new Categorie();

        categorie.setNom(dto.getNom());
        categorie.setDescription(dto.getDescription());

        return categorie;
    }

    // Convertir Entity en ResponseDTO
    public CategorieResponseDTO toResponseDTO(Categorie categorie) {

        return CategorieResponseDTO.builder()
                .id(categorie.getId())
                .nom(categorie.getNom())
                .description(categorie.getDescription())
                .build();
    }
}
