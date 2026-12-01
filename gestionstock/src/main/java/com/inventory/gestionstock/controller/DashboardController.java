
package com.inventory.gestionstock.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.gestionstock.dto.DashboardResponseDTO;
import com.inventory.gestionstock.service.DashboardService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    // Récupérer les statistiques du tableau de bord
    @GetMapping("/statistiques")
    public ResponseEntity<DashboardResponseDTO> obtenirStatistiques() {

        DashboardResponseDTO statistiques =
                dashboardService.obtenirStatistiques();

        return ResponseEntity.ok(statistiques);
    }

}
