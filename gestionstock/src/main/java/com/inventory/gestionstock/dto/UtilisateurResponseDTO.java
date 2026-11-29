
package com.inventory.gestionstock.dto;

import java.time.LocalDateTime;

import com.inventory.gestionstock.enums.RoleUtilisateur;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UtilisateurResponseDTO {

    private Long id;

    private String nom;

    private String email;

    private RoleUtilisateur role;

    private boolean actif;

    private LocalDateTime dateCreation;
}
