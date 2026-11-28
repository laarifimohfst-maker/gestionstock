
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.EntrepotRequestDTO;
import com.inventory.gestionstock.dto.EntrepotResponseDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.EntrepotMapper;
import com.inventory.gestionstock.repository.EntrepotRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class EntrepotService {

    private final EntrepotRepository entrepotRepository;
    private final EntrepotMapper entrepotMapper;

    // Consulter tous les entrepôts
    @Transactional(readOnly = true)
    public List<EntrepotResponseDTO> obtenirTousLesEntrepots() {

        return entrepotRepository.findAll()
                .stream()
                .map(entrepotMapper::toResponseDTO)
                .toList();
    }

    // Consulter un entrepôt par ID
    @Transactional(readOnly = true)
    public EntrepotResponseDTO obtenirEntrepotParId(Long id) {

        Entrepot entrepot = trouverEntrepot(id);

        return entrepotMapper.toResponseDTO(entrepot);
    }

    // Ajouter un entrepôt
    public EntrepotResponseDTO ajouterEntrepot(
            EntrepotRequestDTO dto) {

        if (entrepotRepository.existsByCode(dto.getCode())) {
            throw new BusinessException(
                    "Ce code d'entrepôt existe déjà."
            );
        }

        Entrepot entrepot = entrepotMapper.toEntity(dto);

        Entrepot entrepotEnregistre =
                entrepotRepository.save(entrepot);

        return entrepotMapper.toResponseDTO(entrepotEnregistre);
    }

    // Modifier un entrepôt
    public EntrepotResponseDTO modifierEntrepot(
            Long id,
            EntrepotRequestDTO dto) {

        Entrepot entrepot = trouverEntrepot(id);

        if (!entrepot.getCode().equals(dto.getCode())
                && entrepotRepository.existsByCodeAndIdNot(
                        dto.getCode(), id)) {

            throw new BusinessException(
                    "Ce code est déjà utilisé par un autre entrepôt."
            );
        }

        if (!entrepot.isActif()) {
            throw new BusinessException(
                    "Impossible de modifier un entrepôt désactivé."
            );
        }

        entrepot.setCode(dto.getCode());
        entrepot.setNom(dto.getNom());
        entrepot.setAdresse(dto.getAdresse());
        entrepot.setDescription(dto.getDescription());

        return entrepotMapper.toResponseDTO(entrepot);
    }

    // Désactiver un entrepôt
    public void desactiverEntrepot(Long id) {

        Entrepot entrepot = trouverEntrepot(id);

        if (!entrepot.isActif()) {
            throw new BusinessException(
                    "Cet entrepôt est déjà désactivé."
            );
        }

        entrepot.setActif(false);
    }

    // Réactiver un entrepôt
    public void reactiverEntrepot(Long id) {

        Entrepot entrepot = trouverEntrepot(id);

        if (entrepot.isActif()) {
            throw new BusinessException(
                    "Cet entrepôt est déjà actif."
            );
        }

        entrepot.setActif(true);
    }

    // Méthode privée de recherche
    private Entrepot trouverEntrepot(Long id) {

        return entrepotRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Entrepôt introuvable : " + id
                        )
                );
    }
}
