
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.CategorieRequestDTO;
import com.inventory.gestionstock.dto.CategorieResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.CategorieMapper;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CategorieService {

    private final CategorieRepository categorieRepository;
    private final ProduitRepository produitRepository;
    private final CategorieMapper categorieMapper;

    // Consulter toutes les catégories
    @Transactional(readOnly = true)
    public List<CategorieResponseDTO> obtenirToutesLesCategories() {

        return categorieRepository.findAll()
                .stream()
                .map(categorieMapper::toResponseDTO)
                .toList();
    }

    // Consulter une catégorie par ID
    @Transactional(readOnly = true)
    public CategorieResponseDTO obtenirCategorieParId(Long id) {

        Categorie categorie = trouverCategorie(id);

        return categorieMapper.toResponseDTO(categorie);
    }

    // Ajouter une catégorie
    public CategorieResponseDTO ajouterCategorie(
            CategorieRequestDTO dto) {

        if (categorieRepository.existsByNom(dto.getNom())) {
            throw new BusinessException(
                    "Cette catégorie existe déjà."
            );
        }

        Categorie categorie = categorieMapper.toEntity(dto);

        Categorie categorieEnregistree =
                categorieRepository.save(categorie);

        return categorieMapper.toResponseDTO(categorieEnregistree);
    }

    // Modifier une catégorie
    public CategorieResponseDTO modifierCategorie(
            Long id,
            CategorieRequestDTO dto) {

        Categorie categorie = trouverCategorie(id);

        if (categorieRepository.existsByNomAndIdNot(
                dto.getNom(), id)) {

            throw new BusinessException(
                    "Une autre catégorie possède déjà ce nom."
            );
        }

        categorie.setNom(dto.getNom());
        categorie.setDescription(dto.getDescription());

        return categorieMapper.toResponseDTO(categorie);
    }

    // Supprimer une catégorie
    public void supprimerCategorie(Long id) {

        Categorie categorie = trouverCategorie(id);

        if (produitRepository.existsByCategorie_Id(id)) {
            throw new BusinessException(
                    "Impossible de supprimer cette catégorie : "
                    + "elle est associée à des produits."
            );
        }

        categorieRepository.delete(categorie);
    }

    // Méthode privée de recherche
    private Categorie trouverCategorie(Long id) {

        return categorieRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Catégorie introuvable : " + id
                        )
                );
    }
}
