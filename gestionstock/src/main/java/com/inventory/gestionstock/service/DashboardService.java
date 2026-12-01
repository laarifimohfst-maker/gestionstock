
package com.inventory.gestionstock.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.inventory.gestionstock.dto.DashboardResponseDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.AlerteStockDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.DernierMouvementDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.MouvementJournalierDTO;
import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.entity.Stock;
import com.inventory.gestionstock.enums.TypeMouvement;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.EntrepotRepository;
import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.MouvementStockRepository;
import com.inventory.gestionstock.repository.ProduitRepository;
import com.inventory.gestionstock.repository.StockRepository;
import com.inventory.gestionstock.repository.UtilisateurRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ProduitRepository produitRepository;
    private final CategorieRepository categorieRepository;
    private final FournisseurRepository fournisseurRepository;
    private final EntrepotRepository entrepotRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final StockRepository stockRepository;
    private final MouvementStockRepository mouvementStockRepository;

    private static final int NOMBRE_JOURS = 7;
    private static final int LIMITE_ALERTES = 5;
    private static final int LIMITE_MOUVEMENTS = 5;


    // ==================================================
    // RECUPERATION DES STATISTIQUES DU DASHBOARD
    // ==================================================

    public DashboardResponseDTO obtenirStatistiques() {

        // Vérifier les autorisations de l'utilisateur connecté
        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AccessDeniedException(
                    "Authentification requise."
            );
        }

        boolean estAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );

        boolean estGestionnaire = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_GESTIONNAIRE")
                );

        if (!estAdmin && !estGestionnaire) {

            throw new AccessDeniedException(
                    "Vous ne pouvez pas accéder au tableau de bord."
            );
        }


        // Définir la période des sept derniers jours
        LocalDate dateFin = LocalDate.now();

        LocalDate dateDebut =
                dateFin.minusDays(NOMBRE_JOURS - 1);

        LocalDateTime debutPeriode =
                dateDebut.atStartOfDay();

        LocalDateTime finPeriode =
                dateFin.plusDays(1).atStartOfDay();


        // Récupérer les statistiques journalières
        List<MouvementJournalierDTO> mouvementsJournaliers =
                obtenirMouvementsJournaliers(
                        dateDebut,
                        dateFin,
                        debutPeriode,
                        finPeriode
                );


        // Calculer les totaux à partir des statistiques journalières
        long totalEntrees = mouvementsJournaliers.stream()
                .mapToLong(MouvementJournalierDTO::getEntrees)
                .sum();

        long totalSorties = mouvementsJournaliers.stream()
                .mapToLong(MouvementJournalierDTO::getSorties)
                .sum();

        long totalTransferts = mouvementsJournaliers.stream()
                .mapToLong(MouvementJournalierDTO::getTransferts)
                .sum();


        // Construire les statistiques communes aux deux rôles
        DashboardResponseDTO.DashboardResponseDTOBuilder builder =
                DashboardResponseDTO.builder()

                        .totalStocks(stockRepository.count())

                        .quantiteTotaleStock(
                                stockRepository
                                        .calculerQuantiteTotaleStock()
                        )

                        .totalStocksFaibles(
                                stockRepository
                                        .compterStocksFaibles()
                        )

                        .totalStocksEpuises(
                                stockRepository
                                        .compterStocksEpuises()
                        )

                        .dateDebut(dateDebut)

                        .dateFin(dateFin)

                        .totalEntrees(totalEntrees)

                        .totalSorties(totalSorties)

                        .totalTransferts(totalTransferts)

                        .mouvementsJournaliers(
                                mouvementsJournaliers
                        )

                        .alertesStock(
                                obtenirAlertesStock()
                        )

                        .derniersMouvements(
                                obtenirDerniersMouvements()
                        );


        // Ajouter les statistiques réservées à l'administrateur
        if (estAdmin) {

            builder
                    .totalProduits(produitRepository.count())

                    .totalCategories(categorieRepository.count())

                    .totalFournisseurs(fournisseurRepository.count())

                    .totalEntrepots(entrepotRepository.count())

                    .totalUtilisateurs(utilisateurRepository.count());
        }

        return builder.build();
    }


    // ==================================================
    // STATISTIQUES JOURNALIERES
    // ==================================================

    private List<MouvementJournalierDTO> obtenirMouvementsJournaliers(
            LocalDate dateDebut,
            LocalDate dateFin,
            LocalDateTime debutPeriode,
            LocalDateTime finPeriode) {

        Map<LocalDate, Map<TypeMouvement, Long>> statistiques =
                new LinkedHashMap<>();


        // Initialiser tous les jours avec des valeurs à zéro
        for (LocalDate date = dateDebut;
                !date.isAfter(dateFin);
                date = date.plusDays(1)) {

            Map<TypeMouvement, Long> quantites =
                    new EnumMap<>(TypeMouvement.class);

            quantites.put(TypeMouvement.ENTREE, 0L);
            quantites.put(TypeMouvement.SORTIE, 0L);
            quantites.put(TypeMouvement.TRANSFERT, 0L);

            statistiques.put(date, quantites);
        }


        // Récupérer les résultats agrégés depuis MySQL
        List<Object[]> resultats =
                mouvementStockRepository
                        .calculerStatistiquesJournalieres(
                                debutPeriode,
                                finPeriode
                        );


        // Intégrer les résultats dans les statistiques
        for (Object[] ligne : resultats) {

            LocalDate date = convertirEnLocalDate(ligne[0]);

            TypeMouvement type =
                    (TypeMouvement) ligne[1];

            long quantite =
                    ((Number) ligne[2]).longValue();

            if (statistiques.containsKey(date)) {

                statistiques.get(date)
                        .put(type, quantite);
            }
        }


        // Transformer les statistiques en DTO
        List<MouvementJournalierDTO> mouvements =
                new ArrayList<>();

        statistiques.forEach((date, quantites) -> {

            MouvementJournalierDTO mouvement =
                    MouvementJournalierDTO.builder()

                            .date(date)

                            .entrees(
                                    quantites.get(
                                            TypeMouvement.ENTREE
                                    )
                            )

                            .sorties(
                                    quantites.get(
                                            TypeMouvement.SORTIE
                                    )
                            )

                            .transferts(
                                    quantites.get(
                                            TypeMouvement.TRANSFERT
                                    )
                            )

                            .build();

            mouvements.add(mouvement);
        });

        return mouvements;
    }


    // Convertir la date retournée par la requête JPQL
    private LocalDate convertirEnLocalDate(Object valeur) {

        if (valeur instanceof LocalDate date) {
            return date;
        }

        if (valeur instanceof java.sql.Date date) {
            return date.toLocalDate();
        }

        if (valeur instanceof LocalDateTime date) {
            return date.toLocalDate();
        }

        if (valeur instanceof java.sql.Timestamp date) {
            return date.toLocalDateTime().toLocalDate();
        }

        if (valeur instanceof String date) {
            return LocalDate.parse(date);
        }

        throw new IllegalStateException(
                "Format de date non pris en charge : " + valeur
        );
    }


    // ==================================================
    // ALERTES DE STOCK
    // ==================================================

    private List<AlerteStockDTO> obtenirAlertesStock() {

        return stockRepository
                .trouverAlertesStock(
                        PageRequest.of(0, LIMITE_ALERTES)
                )
                .stream()
                .map(this::convertirAlerteEnDTO)
                .toList();
    }


    private AlerteStockDTO convertirAlerteEnDTO(Stock stock) {

        return AlerteStockDTO.builder()

                .stockId(stock.getId())

                .produitId(stock.getProduit().getId())

                .referenceProduit(
                        stock.getProduit().getReference()
                )

                .nomProduit(stock.getProduit().getNom())

                .entrepotId(stock.getEntrepot().getId())

                .nomEntrepot(stock.getEntrepot().getNom())

                .quantiteDisponible(
                        stock.getQuantiteDisponible()
                )

                .seuilMinimal(stock.getSeuilMinimal())

                .build();
    }


    // ==================================================
    // DERNIERS MOUVEMENTS
    // ==================================================

    private List<DernierMouvementDTO> obtenirDerniersMouvements() {

        return mouvementStockRepository
                .trouverDerniersMouvements(
                        PageRequest.of(0, LIMITE_MOUVEMENTS)
                )
                .stream()
                .map(this::convertirMouvementEnDTO)
                .toList();
    }


    private DernierMouvementDTO convertirMouvementEnDTO(
            MouvementStock mouvement) {

        Stock stockSource = mouvement.getStockSource();

        Stock stockDestination =
                mouvement.getStockDestination();

        // Récupérer le produit depuis le stock disponible
        Stock stockProduit = stockSource != null
                ? stockSource
                : stockDestination;

        String nomProduit = stockProduit != null
                ? stockProduit.getProduit().getNom()
                : null;

        String entrepotSource = stockSource != null
                ? stockSource.getEntrepot().getNom()
                : null;

        String entrepotDestination = stockDestination != null
                ? stockDestination.getEntrepot().getNom()
                : null;


        return DernierMouvementDTO.builder()

                .id(mouvement.getId())

                .nomProduit(nomProduit)

                .type(mouvement.getType())

                .quantite(mouvement.getQuantite())

                .entrepotSource(entrepotSource)

                .entrepotDestination(entrepotDestination)

                .motif(mouvement.getMotif())

                .dateMouvement(mouvement.getDateMouvement())

                .build();
    }

}
