
package com.inventory.gestionstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.MouvementStockRequestDTO;
import com.inventory.gestionstock.dto.MouvementStockResponseDTO;
import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.entity.Stock;
import com.inventory.gestionstock.enums.TypeMouvement;
import com.inventory.gestionstock.exception.BusinessException;
import com.inventory.gestionstock.exception.ResourceNotFoundException;
import com.inventory.gestionstock.mapper.MouvementStockMapper;
import com.inventory.gestionstock.repository.MouvementStockRepository;
import com.inventory.gestionstock.repository.StockRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class MouvementStockService {

    private final StockRepository stockRepository;
    private final MouvementStockRepository mouvementRepository;
    private final MouvementStockMapper mouvementMapper;

    // Effectuer un mouvement selon son type
    public MouvementStockResponseDTO effectuerMouvement(
            MouvementStockRequestDTO dto) {

        return switch (dto.getType()) {

            case ENTREE -> effectuerEntree(dto);

            case SORTIE -> effectuerSortie(dto);

            case TRANSFERT -> effectuerTransfert(dto);
        };
    }

    // Effectuer une entrée de stock
    private MouvementStockResponseDTO effectuerEntree(
            MouvementStockRequestDTO dto) {

        if (dto.getStockSourceId() != null) {
            throw new BusinessException(
                    "Une entrée ne doit pas avoir de stock source."
            );
        }

        Stock destination = trouverEtVerrouiller(
                dto.getStockDestinationId()
        );

        verifierStockActif(destination);

        int quantiteAvant = destination.getQuantiteDisponible();

        int quantiteApres = Math.addExact(
                quantiteAvant,
                dto.getQuantite()
        );

        destination.setQuantiteDisponible(quantiteApres);

        MouvementStock mouvement = new MouvementStock();

        mouvement.setType(TypeMouvement.ENTREE);
        mouvement.setQuantite(dto.getQuantite());
        mouvement.setStockDestination(destination);
        mouvement.setQuantiteDestinationAvant(quantiteAvant);
        mouvement.setQuantiteDestinationApres(quantiteApres);
        mouvement.setMotif(dto.getMotif());

        return enregistrerMouvement(mouvement);
    }

    // Effectuer une sortie de stock
    private MouvementStockResponseDTO effectuerSortie(
            MouvementStockRequestDTO dto) {

        if (dto.getStockDestinationId() != null) {
            throw new BusinessException(
                    "Une sortie ne doit pas avoir de stock destination."
            );
        }

        Stock source = trouverEtVerrouiller(
                dto.getStockSourceId()
        );

        verifierStockActif(source);

        int quantiteAvant = source.getQuantiteDisponible();

        if (quantiteAvant < dto.getQuantite()) {
            throw new BusinessException(
                    "Stock insuffisant. Quantité disponible : "
                    + quantiteAvant
            );
        }

        int quantiteApres = quantiteAvant - dto.getQuantite();

        source.setQuantiteDisponible(quantiteApres);

        MouvementStock mouvement = new MouvementStock();

        mouvement.setType(TypeMouvement.SORTIE);
        mouvement.setQuantite(dto.getQuantite());
        mouvement.setStockSource(source);
        mouvement.setQuantiteSourceAvant(quantiteAvant);
        mouvement.setQuantiteSourceApres(quantiteApres);
        mouvement.setMotif(dto.getMotif());

        return enregistrerMouvement(mouvement);
    }

    // Effectuer un transfert entre deux stocks
    private MouvementStockResponseDTO effectuerTransfert(
            MouvementStockRequestDTO dto) {

        Long sourceId = dto.getStockSourceId();
        Long destinationId = dto.getStockDestinationId();

        if (sourceId == null || destinationId == null) {
                throw new BusinessException(
                        "Le stock source et destination sont obligatoires."
                );
        }

        if (sourceId.equals(destinationId)) {
            throw new BusinessException(
                    "Le stock source et destination doivent être différents."
            );
        }

        // Verrouiller les deux stocks dans l'ordre des identifiants
        Stock premier;
        Stock second;

        if (sourceId < destinationId) {
            premier = trouverEtVerrouiller(sourceId);
            second = trouverEtVerrouiller(destinationId);
        } else {
            premier = trouverEtVerrouiller(destinationId);
            second = trouverEtVerrouiller(sourceId);
        }

        Stock source = sourceId.equals(premier.getId())
                ? premier : second;

        Stock destination = destinationId.equals(premier.getId())
                ? premier : second;

        verifierStockActif(source);
        verifierStockActif(destination);

        if (!source.getProduit().getId().equals(
                destination.getProduit().getId())) {

            throw new BusinessException(
                    "Le transfert doit concerner le même produit."
            );
        }

        if (source.getEntrepot().getId().equals(
                destination.getEntrepot().getId())) {

            throw new BusinessException(
                    "Les entrepôts doivent être différents."
            );
        }

        int sourceAvant = source.getQuantiteDisponible();
        int destinationAvant = destination.getQuantiteDisponible();

        if (sourceAvant < dto.getQuantite()) {
            throw new BusinessException(
                    "Stock insuffisant dans l'entrepôt source."
            );
        }

        int sourceApres = sourceAvant - dto.getQuantite();

        int destinationApres = Math.addExact(
                destinationAvant,
                dto.getQuantite()
        );

        source.setQuantiteDisponible(sourceApres);
        destination.setQuantiteDisponible(destinationApres);

        MouvementStock mouvement = new MouvementStock();

        mouvement.setType(TypeMouvement.TRANSFERT);
        mouvement.setQuantite(dto.getQuantite());

        mouvement.setStockSource(source);
        mouvement.setStockDestination(destination);

        mouvement.setQuantiteSourceAvant(sourceAvant);
        mouvement.setQuantiteSourceApres(sourceApres);

        mouvement.setQuantiteDestinationAvant(destinationAvant);
        mouvement.setQuantiteDestinationApres(destinationApres);

        mouvement.setMotif(dto.getMotif());

        return enregistrerMouvement(mouvement);
    }

    // Consulter tous les mouvements
    @Transactional(readOnly = true)
    public List<MouvementStockResponseDTO> obtenirTousLesMouvements() {

        return mouvementRepository
                .findAllByOrderByDateMouvementDesc()
                .stream()
                .map(mouvementMapper::toResponseDTO)
                .toList();
    }

    // Consulter les mouvements d'un stock
    @Transactional(readOnly = true)
    public List<MouvementStockResponseDTO> obtenirMouvementsParStock(
            Long stockId) {

        if (!stockRepository.existsById(stockId)) {
            throw new ResourceNotFoundException(
                    "Stock introuvable : " + stockId
            );
        }

        return mouvementRepository
                .findByStockSource_IdOrStockDestination_IdOrderByDateMouvementDesc(
                        stockId, stockId
                )
                .stream()
                .map(mouvementMapper::toResponseDTO)
                .toList();
    }

    // Vérifier et verrouiller un stock
    private Stock trouverEtVerrouiller(Long id) {

        if (id == null) {
            throw new BusinessException(
                    "L'identifiant du stock est obligatoire."
            );
        }

        return stockRepository.trouverEtVerrouillerParId(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Stock introuvable : " + id
                        )
                );
    }

    // Vérifier que le stock et ses références sont actifs
    private void verifierStockActif(Stock stock) {

        if (!stock.getProduit().isActif()) {
            throw new BusinessException(
                    "Le produit associé au stock est désactivé."
            );
        }

        if (!stock.getEntrepot().isActif()) {
            throw new BusinessException(
                    "L'entrepôt associé au stock est désactivé."
            );
        }
    }

    // Enregistrer le mouvement et construire la réponse
    private MouvementStockResponseDTO enregistrerMouvement(
            MouvementStock mouvement) {

        MouvementStock mouvementEnregistre =
                mouvementRepository.saveAndFlush(mouvement);

        return mouvementMapper.toResponseDTO(mouvementEnregistre);
    }
}
