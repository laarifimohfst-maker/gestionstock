
package com.inventory.gestionstock.mapper;

import org.springframework.stereotype.Component;

import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.ProduitResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
import com.inventory.gestionstock.entity.Fournisseur;
import com.inventory.gestionstock.entity.Produit;

@Component
public class ProduitMapper {

    // Convertir RequestDTO en Entity
    public Produit toEntity(
            ProduitRequestDTO dto,
            Categorie categorie,
            Fournisseur fournisseur) {

        Produit produit = new Produit();

        produit.setReference(dto.getReference());
        produit.setNom(dto.getNom());
        produit.setDescription(dto.getDescription());
        produit.setPrixUnitaire(dto.getPrixUnitaire());
        produit.setCategorie(categorie);
        produit.setFournisseur(fournisseur);

        return produit;
    }

    // Convertir Entity en ResponseDTO
    public ProduitResponseDTO toResponseDTO(Produit produit) {

        return ProduitResponseDTO.builder()
                .id(produit.getId())
                .reference(produit.getReference())
                .nom(produit.getNom())
                .description(produit.getDescription())
                .prixUnitaire(produit.getPrixUnitaire())
                .actif(produit.isActif())
                .categorieId(produit.getCategorie().getId())
                .categorieNom(produit.getCategorie().getNom())
                .fournisseurId(produit.getFournisseur().getId())
                .fournisseurNom(produit.getFournisseur().getNom())
                .build();
    }
}
