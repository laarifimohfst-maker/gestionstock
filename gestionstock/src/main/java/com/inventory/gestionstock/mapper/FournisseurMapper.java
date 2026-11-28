
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.FournisseurResponseDTO;
import com.inventory.gestionstock.entity.Fournisseur;

@Component
public class FournisseurMapper {

    // RequestDTO vers Entity
    public Fournisseur toEntity(FournisseurRequestDTO dto) {

        Fournisseur fournisseur = new Fournisseur();

        fournisseur.setNom(dto.getNom());
        fournisseur.setEmail(dto.getEmail());
        fournisseur.setTelephone(dto.getTelephone());
        fournisseur.setAdresse(dto.getAdresse());

        return fournisseur;
    }

    // Entity vers ResponseDTO
    public FournisseurResponseDTO toResponseDTO(
            Fournisseur fournisseur) {

        return FournisseurResponseDTO.builder()
                .id(fournisseur.getId())
                .nom(fournisseur.getNom())
                .email(fournisseur.getEmail())
                .telephone(fournisseur.getTelephone())
                .adresse(fournisseur.getAdresse())
                .build();
    }
}
