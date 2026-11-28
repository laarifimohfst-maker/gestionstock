
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.ProduitRequestDTO;
import com.inventory.gestionstock.dto.ProduitResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
import com.inventory.gestionstock.entity.Fournisseur;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.ProduitMapper;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ProduitService {

    private final ProduitRepository produitRepository;
    private final CategorieRepository categorieRepository;
    private final FournisseurRepository fournisseurRepository;
    private final ProduitMapper produitMapper;

    // Consulter tous les produits
    @Transactional(readOnly = true)
    public List<ProduitResponseDTO> obtenirTousLesProduits() {

        return produitRepository.findAll()
                .stream()
                .map(produitMapper::toResponseDTO)
                .toList();
    }

    // Consulter un produit par son identifiant
    @Transactional(readOnly = true)
    public ProduitResponseDTO obtenirProduitParId(Long id) {

        Produit produit = trouverProduit(id);

        return produitMapper.toResponseDTO(produit);
    }

    // Ajouter un produit
    public ProduitResponseDTO ajouterProduit(ProduitRequestDTO dto) {

        if (produitRepository.existsByReference(dto.getReference())) {
            throw new BusinessException(
                    "Cette référence produit existe déjà."
            );
        }

        Categorie categorie = categorieRepository.findById(dto.getCategorieId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Catégorie introuvable : " + dto.getCategorieId()
                        )
                );

        Fournisseur fournisseur = fournisseurRepository.findById(dto.getFournisseurId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Fournisseur introuvable : " + dto.getFournisseurId()
                        )
                );

        Produit produit = produitMapper.toEntity(
                dto,
                categorie,
                fournisseur
        );

        Produit produitEnregistre = produitRepository.save(produit);

        return produitMapper.toResponseDTO(produitEnregistre);
    }

    // Modifier un produit
    public ProduitResponseDTO modifierProduit(
            Long id,
            ProduitRequestDTO dto) {

        Produit produit = trouverProduit(id);

        if (!produit.getReference().equals(dto.getReference())
                && produitRepository.existsByReference(dto.getReference())) {

            throw new BusinessException(
                    "Cette référence est déjà utilisée."
            );
        }

        Categorie categorie = categorieRepository.findById(dto.getCategorieId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Catégorie introuvable : " + dto.getCategorieId()
                        )
                );

        Fournisseur fournisseur = fournisseurRepository.findById(dto.getFournisseurId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Fournisseur introuvable : " + dto.getFournisseurId()
                        )
                );

        produit.setReference(dto.getReference());
        produit.setNom(dto.getNom());
        produit.setDescription(dto.getDescription());
        produit.setPrixUnitaire(dto.getPrixUnitaire());
        produit.setCategorie(categorie);
        produit.setFournisseur(fournisseur);

        return produitMapper.toResponseDTO(produit);
    }

    // Désactiver un produit
    public void desactiverProduit(Long id) {

        Produit produit = trouverProduit(id);

        if (!produit.isActif()) {
            throw new BusinessException(
                    "Ce produit est déjà désactivé."
            );
        }

        produit.setActif(false);
    }

    // Activer un produit
     public void activerProduit(Long id) {

        Produit produit = trouverProduit(id);

        if (produit.isActif()) {
             throw new BusinessException(
                     "Ce produit est déjà actif."
             );
    }

        produit.setActif(true);
    }

    // Méthode privée pour rechercher un produit
    private Produit trouverProduit(Long id) {

        return produitRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Produit introuvable : " + id
                        )
                );
    }
}
