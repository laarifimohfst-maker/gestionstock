
package com.inventory.gestionstock.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Categorie;

public interface CategorieRepository
        extends JpaRepository<Categorie, Long> {

    boolean existsByNom(String nom);

    boolean existsByNomAndIdNot(String nom, Long id);
}
