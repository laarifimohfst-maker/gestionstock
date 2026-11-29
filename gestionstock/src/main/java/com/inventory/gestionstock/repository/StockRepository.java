
package com.inventory.gestionstock.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.inventory.gestionstock.entity.Stock;

import jakarta.persistence.LockModeType;


public interface StockRepository extends JpaRepository<Stock, Long> {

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
}
