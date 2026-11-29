
package com.inventory.gestionstock.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.MouvementStock;


public interface MouvementStockRepository
        extends JpaRepository<MouvementStock, Long> {

    // Consulter tous les mouvements du plus récent au plus ancien
    List<MouvementStock> findAllByOrderByDateMouvementDesc();

    // Consulter les mouvements concernant un stock
    List<MouvementStock>
        findByStockSource_IdOrStockDestination_IdOrderByDateMouvementDesc(
            Long stockSourceId,
            Long stockDestinationId
        );
}
