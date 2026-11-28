
package com.inventory.gestionstock.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Entrepot;

public interface EntrepotRepository
        extends JpaRepository<Entrepot, Long> {

    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, Long id);
}
