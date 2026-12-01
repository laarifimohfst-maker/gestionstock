
package com.inventory.gestionstock.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.inventory.gestionstock.entity.Stock;

import jakarta.persistence.LockModeType;

public interface StockRepository extends JpaRepository<Stock, Long> {

    // ==================================================
    // METHODES EXISTANTES
    // ==================================================

    Optional<Stock> findByProduit_IdAndEntrepot_Id(
            Long produitId,
            Long entrepotId
    );

    boolean existsByProduit_IdAndEntrepot_Id(
            Long produitId,
            Long entrepotId
    );

    List<Stock> findByEntrepot_Id(Long entrepotId);

    List<Stock> findByProduit_Id(Long produitId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Stock s WHERE s.id = :id")
    Optional<Stock> trouverEtVerrouillerParId(
            @Param("id") Long id
    );


    // ==================================================
    // STATISTIQUES DU DASHBOARD
    // ==================================================

    // Calculer la quantité totale disponible
    @Query("""
            SELECT COALESCE(SUM(s.quantiteDisponible), 0)
            FROM Stock s
            """)
    long calculerQuantiteTotaleStock();


    // Compter les stocks ayant atteint le seuil minimal
    @Query("""
            SELECT COUNT(s)
            FROM Stock s
            WHERE s.quantiteDisponible <= s.seuilMinimal
            """)
    long compterStocksFaibles();


    // Compter les stocks épuisés
    @Query("""
            SELECT COUNT(s)
            FROM Stock s
            WHERE s.quantiteDisponible = 0
            """)
    long compterStocksEpuises();


    // Récupérer les alertes de stock avec les informations
    // du produit et de l'entrepôt
    @Query("""
            SELECT s
            FROM Stock s
            JOIN FETCH s.produit
            JOIN FETCH s.entrepot
            WHERE s.quantiteDisponible <= s.seuilMinimal
            ORDER BY s.quantiteDisponible ASC, s.id ASC
            """)
    List<Stock> trouverAlertesStock(Pageable pageable);

}
