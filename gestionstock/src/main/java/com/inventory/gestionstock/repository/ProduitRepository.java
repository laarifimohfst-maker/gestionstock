
package com.inventory.gestionstock.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Produit;

public interface ProduitRepository
        extends JpaRepository<Produit, Long> {

    Optional<Produit> findByReference(String reference);

    boolean existsByReference(String reference);

    boolean existsByCategorie_Id(Long categorieId);

    boolean existsByFournisseur_Id(Long fournisseurId);
}
