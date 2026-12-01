package com.inventory.gestionstock.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.inventory.gestionstock.enums.TypeMouvement;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardResponseDTO {

    // Statistiques réservées à l'administrateur

    private Long totalProduits;
    private Long totalCategories;
    private Long totalFournisseurs;
    private Long totalEntrepots;
    private Long totalUtilisateurs;

    // Statistiques communes aux deux rôles

    private long totalStocks;
    private long quantiteTotaleStock;
    private long totalStocksFaibles;
    private long totalStocksEpuises;

    // Période des statistiques de mouvements

    private LocalDate dateDebut;
    private LocalDate dateFin;

    // Statistiques des mouvements sur la période

    private long totalEntrees;
    private long totalSorties;
    private long totalTransferts;

    // Données pour le graphique

    private List<MouvementJournalierDTO> mouvementsJournaliers;

    // Liste des alertes de stock

    private List<AlerteStockDTO> alertesStock;

    // Liste des derniers mouvements

    private List<DernierMouvementDTO> derniersMouvements;


    // DTO pour les statistiques journalières

    @Getter
    @Builder
    public static class MouvementJournalierDTO {

        private LocalDate date;

        private long entrees;

        private long sorties;

        private long transferts;
    }


    // DTO pour les alertes de stock

    @Getter
    @Builder
    public static class AlerteStockDTO {

        private Long stockId;

        private Long produitId;

        private String referenceProduit;

        private String nomProduit;

        private Long entrepotId;

        private String nomEntrepot;

        private Integer quantiteDisponible;

        private Integer seuilMinimal;
    }


    // DTO pour les derniers mouvements

    @Getter
    @Builder
    public static class DernierMouvementDTO {

        private Long id;

        private String nomProduit;

        private TypeMouvement type;

        private Integer quantite;

        private String entrepotSource;

        private String entrepotDestination;

        private String motif;

        private LocalDateTime dateMouvement;
    }
}