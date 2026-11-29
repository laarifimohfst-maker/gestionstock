
package com.inventory.gestionstock.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.inventory.gestionstock.entity.Utilisateur;
import com.inventory.gestionstock.enums.RoleUtilisateur;

public interface UtilisateurRepository
        extends JpaRepository<Utilisateur, Long> {

    Optional<Utilisateur> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRoleAndActifTrue(RoleUtilisateur role);

}
