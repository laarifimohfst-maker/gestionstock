
package com.inventory.gestionstock.service;

import com.inventory.gestionstock.dto.FournisseurRequestDTO;
import com.inventory.gestionstock.dto.FournisseurResponseDTO;

import com.inventory.gestionstock.entity.Fournisseur;

import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.ProduitRepository;

import com.inventory.gestionstock.mapper.FournisseurMapper;

import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FournisseurService {

    private final FournisseurRepository fournisseurRepository;
    private final ProduitRepository produitRepository;
    private final FournisseurMapper fournisseurMapper;

    // Consulter tous les fournisseurs
    @Transactional(readOnly = true)
    public List<FournisseurResponseDTO> obtenirTousLesFournisseurs() {

        return fournisseurRepository.findAll()
                .stream()
                .map(fournisseurMapper::toResponseDTO)
                .toList();
    }

    // Consulter un fournisseur par ID
    @Transactional(readOnly = true)
    public FournisseurResponseDTO obtenirFournisseurParId(Long id) {

        Fournisseur fournisseur = trouverFournisseur(id);

        return fournisseurMapper.toResponseDTO(fournisseur);
    }

    // Ajouter un fournisseur
    public FournisseurResponseDTO ajouterFournisseur(
            FournisseurRequestDTO dto) {

        Fournisseur fournisseur = fournisseurMapper.toEntity(dto);

        Fournisseur fournisseurEnregistre =
                fournisseurRepository.save(fournisseur);

        return fournisseurMapper.toResponseDTO(fournisseurEnregistre);
    }

    // Modifier un fournisseur
    public FournisseurResponseDTO modifierFournisseur(
            Long id,
            FournisseurRequestDTO dto) {

        Fournisseur fournisseur = trouverFournisseur(id);

        fournisseur.setNom(dto.getNom());
        fournisseur.setEmail(dto.getEmail());
        fournisseur.setTelephone(dto.getTelephone());
        fournisseur.setAdresse(dto.getAdresse());

        return fournisseurMapper.toResponseDTO(fournisseur);
    }

    // Supprimer un fournisseur
    public void supprimerFournisseur(Long id) {

        Fournisseur fournisseur = trouverFournisseur(id);

        if (produitRepository.existsByFournisseur_Id(id)) {
            throw new BusinessException(
                    "Impossible de supprimer ce fournisseur : "
                    + "il est associé à des produits."
            );
        }

        fournisseurRepository.delete(fournisseur);
    }

    // Méthode privée de recherche
    private Fournisseur trouverFournisseur(Long id) {

        return fournisseurRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Fournisseur introuvable : " + id
                        )
                );
    }
}
