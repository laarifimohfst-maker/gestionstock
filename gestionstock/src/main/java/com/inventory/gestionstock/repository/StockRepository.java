
package com.inventory.gestionstock.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Stock;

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
}
