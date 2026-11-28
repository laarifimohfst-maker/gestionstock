package com.inventory.gestionstock.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Fournisseur;

public interface FournisseurRepository extends JpaRepository<Fournisseur, Long> {
    
    Optional<Fournisseur> findByEmail(String email);

}
