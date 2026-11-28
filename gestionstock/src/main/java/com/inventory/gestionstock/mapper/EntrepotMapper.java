
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.EntrepotResponseDTO;
import com.inventory.gestionstock.entity.Entrepot;

@Component
public class EntrepotMapper {

    // RequestDTO vers Entity
    public Entrepot toEntity(EntrepotRequestDTO dto) {

        Entrepot entrepot = new Entrepot();

        entrepot.setCode(dto.getCode());
        entrepot.setNom(dto.getNom());
        entrepot.setAdresse(dto.getAdresse());
        entrepot.setDescription(dto.getDescription());

        return entrepot;
    }

    // Entity vers ResponseDTO
    public EntrepotResponseDTO toResponseDTO(Entrepot entrepot) {

        return EntrepotResponseDTO.builder()
                .id(entrepot.getId())
                .code(entrepot.getCode())
                .nom(entrepot.getNom())
                .adresse(entrepot.getAdresse())
                .description(entrepot.getDescription())
                .actif(entrepot.isActif())
                .build();
    }
}
