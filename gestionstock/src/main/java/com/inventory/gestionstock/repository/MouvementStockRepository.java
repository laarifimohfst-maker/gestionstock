
package com.inventory.gestionstock.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.enums.TypeMouvement;

public interface MouvementStockRepository
        extends JpaRepository<MouvementStock, Long> {

    // ==================================================
    // METHODES EXISTANTES
    // ==================================================

    // Consulter tous les mouvements du plus récent au plus ancien
    List<MouvementStock> findAllByOrderByDateMouvementDesc();

    // Consulter les mouvements concernant un stock
    List<MouvementStock>
        findByStockSource_IdOrStockDestination_IdOrderByDateMouvementDesc(
            Long stockSourceId,
            Long stockDestinationId
        );


    // ==================================================
    // STATISTIQUES DU DASHBOARD
    // ==================================================

    // Calculer la quantité totale par type de mouvement
    // sur une période donnée
    @Query("""
            SELECT COALESCE(SUM(m.quantite), 0)
            FROM MouvementStock m
            WHERE m.type = :type
            AND m.dateMouvement >= :dateDebut
            AND m.dateMouvement < :dateFin
            """)
    long calculerQuantiteParTypeEtPeriode(
            @Param("type") TypeMouvement type,
            @Param("dateDebut") LocalDateTime dateDebut,
            @Param("dateFin") LocalDateTime dateFin
    );


    // Calculer les quantités journalières par type
    // pour alimenter le graphique du Dashboard
    @Query("""
            SELECT FUNCTION('DATE', m.dateMouvement),
                   m.type,
                   SUM(m.quantite)
            FROM MouvementStock m
            WHERE m.dateMouvement >= :dateDebut
            AND m.dateMouvement < :dateFin
            GROUP BY FUNCTION('DATE', m.dateMouvement), m.type
            ORDER BY FUNCTION('DATE', m.dateMouvement) ASC
            """)
    List<Object[]> calculerStatistiquesJournalieres(
            @Param("dateDebut") LocalDateTime dateDebut,
            @Param("dateFin") LocalDateTime dateFin
    );


    // Récupérer les derniers mouvements avec les informations
    // des stocks, produits et entrepôts associés
    @Query("""
            SELECT m
            FROM MouvementStock m

            LEFT JOIN FETCH m.stockSource ss
            LEFT JOIN FETCH ss.produit
            LEFT JOIN FETCH ss.entrepot

            LEFT JOIN FETCH m.stockDestination sd
            LEFT JOIN FETCH sd.produit
            LEFT JOIN FETCH sd.entrepot

            ORDER BY m.dateMouvement DESC, m.id DESC
            """)
    List<MouvementStock> trouverDerniersMouvements(
            Pageable pageable
    );

}
