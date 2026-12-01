
package com.inventory.gestionstock.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import com.inventory.gestionstock.dto.DashboardResponseDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.AlerteStockDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.DernierMouvementDTO;
import com.inventory.gestionstock.dto.DashboardResponseDTO.MouvementJournalierDTO;
import com.inventory.gestionstock.entity.Entrepot;
import com.inventory.gestionstock.entity.MouvementStock;
import com.inventory.gestionstock.entity.Produit;
import com.inventory.gestionstock.entity.Stock;
import com.inventory.gestionstock.enums.TypeMouvement;
import com.inventory.gestionstock.repository.CategorieRepository;
import com.inventory.gestionstock.repository.EntrepotRepository;
import com.inventory.gestionstock.repository.FournisseurRepository;
import com.inventory.gestionstock.repository.MouvementStockRepository;
import com.inventory.gestionstock.repository.ProduitRepository;
import com.inventory.gestionstock.repository.StockRepository;
import com.inventory.gestionstock.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private ProduitRepository produitRepository;

    @Mock
    private CategorieRepository categorieRepository;

    @Mock
    private FournisseurRepository fournisseurRepository;

    @Mock
    private EntrepotRepository entrepotRepository;

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private StockRepository stockRepository;

    @Mock
    private MouvementStockRepository mouvementStockRepository;

    @InjectMocks
    private DashboardService dashboardService;

    private Produit produit;

    private Entrepot entrepotSource;

    private Entrepot entrepotDestination;

    private Stock stockSource;

    private Stock stockDestination;

    private LocalDate aujourdHui;


    // ==================================================
    // INITIALISATION DES DONNEES
    // ==================================================

    @BeforeEach
    void setUp() {

        SecurityContextHolder.clearContext();

        aujourdHui = LocalDate.now();

        produit = new Produit();
        produit.setId(1L);
        produit.setReference("REF001");
        produit.setNom("Clavier");
        produit.setActif(true);

        entrepotSource = new Entrepot();
        entrepotSource.setId(1L);
        entrepotSource.setCode("ENT001");
        entrepotSource.setNom("Entrepôt principal");
        entrepotSource.setActif(true);

        entrepotDestination = new Entrepot();
        entrepotDestination.setId(2L);
        entrepotDestination.setCode("ENT002");
        entrepotDestination.setNom("Entrepôt secondaire");
        entrepotDestination.setActif(true);

        stockSource = new Stock();
        stockSource.setId(1L);
        stockSource.setProduit(produit);
        stockSource.setEntrepot(entrepotSource);
        stockSource.setQuantiteDisponible(5);
        stockSource.setSeuilMinimal(10);

        stockDestination = new Stock();
        stockDestination.setId(2L);
        stockDestination.setProduit(produit);
        stockDestination.setEntrepot(entrepotDestination);
        stockDestination.setQuantiteDisponible(50);
        stockDestination.setSeuilMinimal(10);
    }


    // Nettoyer le contexte de sécurité après chaque test
    @AfterEach
    void tearDown() {

        SecurityContextHolder.clearContext();
    }


    // Simuler un utilisateur authentifié
    private void authentifier(String role) {

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        "utilisateur@test.com",
                        null,
                        List.of(
                                new SimpleGrantedAuthority(
                                        "ROLE_" + role
                                )
                        )
                );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);
    }


    // ==================================================
    // TEST 1 : STATISTIQUES ADMIN
    // ==================================================

    @Test
    void obtenirStatistiques_Admin_RetourneToutesLesStatistiques() {

        authentifier("ADMIN");

        when(produitRepository.count())
                .thenReturn(20L);

        when(categorieRepository.count())
                .thenReturn(5L);

        when(fournisseurRepository.count())
                .thenReturn(8L);

        when(entrepotRepository.count())
                .thenReturn(3L);

        when(utilisateurRepository.count())
                .thenReturn(4L);

        when(stockRepository.count())
                .thenReturn(30L);

        when(stockRepository.calculerQuantiteTotaleStock())
                .thenReturn(500L);

        when(stockRepository.compterStocksFaibles())
                .thenReturn(6L);

        when(stockRepository.compterStocksEpuises())
                .thenReturn(2L);

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertNotNull(resultat);

        assertEquals(20L, resultat.getTotalProduits());
        assertEquals(5L, resultat.getTotalCategories());
        assertEquals(8L, resultat.getTotalFournisseurs());
        assertEquals(3L, resultat.getTotalEntrepots());
        assertEquals(4L, resultat.getTotalUtilisateurs());

        assertEquals(30L, resultat.getTotalStocks());
        assertEquals(500L, resultat.getQuantiteTotaleStock());
        assertEquals(6L, resultat.getTotalStocksFaibles());
        assertEquals(2L, resultat.getTotalStocksEpuises());

        verify(produitRepository).count();
        verify(categorieRepository).count();
        verify(fournisseurRepository).count();
        verify(entrepotRepository).count();
        verify(utilisateurRepository).count();
    }


    // ==================================================
    // TEST 2 : STATISTIQUES GESTIONNAIRE
    // ==================================================

    @Test
    void obtenirStatistiques_Gestionnaire_RetourneStatistiquesCommunes() {

        authentifier("GESTIONNAIRE");

        when(stockRepository.count())
                .thenReturn(15L);

        when(stockRepository.calculerQuantiteTotaleStock())
                .thenReturn(200L);

        when(stockRepository.compterStocksFaibles())
                .thenReturn(4L);

        when(stockRepository.compterStocksEpuises())
                .thenReturn(1L);

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertNotNull(resultat);

        // Statistiques administratives absentes
        assertNull(resultat.getTotalProduits());
        assertNull(resultat.getTotalCategories());
        assertNull(resultat.getTotalFournisseurs());
        assertNull(resultat.getTotalEntrepots());
        assertNull(resultat.getTotalUtilisateurs());

        // Statistiques communes présentes
        assertEquals(15L, resultat.getTotalStocks());
        assertEquals(200L, resultat.getQuantiteTotaleStock());
        assertEquals(4L, resultat.getTotalStocksFaibles());
        assertEquals(1L, resultat.getTotalStocksEpuises());

        // Vérifier que les repositories administratifs
        // ne sont jamais sollicités
        verifyNoInteractions(
                produitRepository,
                categorieRepository,
                fournisseurRepository,
                entrepotRepository,
                utilisateurRepository
        );
    }


    // ==================================================
    // TEST 3 : BASE DE DONNEES VIDE
    // ==================================================

    @Test
    void obtenirStatistiques_BaseVide_RetourneDesZeros() {

        authentifier("ADMIN");

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertNotNull(resultat);

        assertEquals(0L, resultat.getTotalProduits());
        assertEquals(0L, resultat.getTotalCategories());
        assertEquals(0L, resultat.getTotalFournisseurs());
        assertEquals(0L, resultat.getTotalEntrepots());
        assertEquals(0L, resultat.getTotalUtilisateurs());

        assertEquals(0L, resultat.getTotalStocks());
        assertEquals(0L, resultat.getQuantiteTotaleStock());
        assertEquals(0L, resultat.getTotalStocksFaibles());
        assertEquals(0L, resultat.getTotalStocksEpuises());

        assertEquals(0L, resultat.getTotalEntrees());
        assertEquals(0L, resultat.getTotalSorties());
        assertEquals(0L, resultat.getTotalTransferts());

        assertTrue(resultat.getAlertesStock().isEmpty());
        assertTrue(resultat.getDerniersMouvements().isEmpty());

        assertEquals(
                7,
                resultat.getMouvementsJournaliers().size()
        );
    }


    // ==================================================
    // TEST 4 : PERIODE DES SEPT DERNIERS JOURS
    // ==================================================

    @Test
    void obtenirStatistiques_RetournePeriodeDeSeptJours() {

        authentifier("GESTIONNAIRE");

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        LocalDate dateDebut = aujourdHui.minusDays(6);

        assertEquals(dateDebut, resultat.getDateDebut());
        assertEquals(aujourdHui, resultat.getDateFin());

        assertEquals(
                7,
                resultat.getMouvementsJournaliers().size()
        );

        assertEquals(
                dateDebut,
                resultat.getMouvementsJournaliers()
                        .getFirst().getDate()
        );

        assertEquals(
                aujourdHui,
                resultat.getMouvementsJournaliers()
                        .getLast().getDate()
        );

        verify(mouvementStockRepository)
                .calculerStatistiquesJournalieres(
                        dateDebut.atStartOfDay(),
                        aujourdHui.plusDays(1).atStartOfDay()
                );
    }


    // ==================================================
    // TEST 5 : CALCUL DES MOUVEMENTS JOURNALIERS
    // ==================================================

    @Test
    void obtenirStatistiques_CalculeCorrectementLesMouvements() {

        authentifier("GESTIONNAIRE");

        List<Object[]> donnees = List.of(

                new Object[] {
                        aujourdHui.minusDays(1),
                        TypeMouvement.ENTREE,
                        50L
                },

                new Object[] {
                        aujourdHui,
                        TypeMouvement.ENTREE,
                        100L
                },

                new Object[] {
                        aujourdHui,
                        TypeMouvement.SORTIE,
                        30L
                },

                new Object[] {
                        aujourdHui,
                        TypeMouvement.TRANSFERT,
                        20L
                }
        );

        when(mouvementStockRepository
                .calculerStatistiquesJournalieres(
                        any(LocalDateTime.class),
                        any(LocalDateTime.class)
                ))
                .thenReturn(donnees);

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(150L, resultat.getTotalEntrees());
        assertEquals(30L, resultat.getTotalSorties());
        assertEquals(20L, resultat.getTotalTransferts());

        MouvementJournalierDTO dernierJour =
                resultat.getMouvementsJournaliers().getLast();

        assertEquals(aujourdHui, dernierJour.getDate());
        assertEquals(100L, dernierJour.getEntrees());
        assertEquals(30L, dernierJour.getSorties());
        assertEquals(20L, dernierJour.getTransferts());
    }


    // ==================================================
    // TEST 6 : JOURS SANS MOUVEMENTS
    // ==================================================

    @Test
    void obtenirStatistiques_CompleteLesJoursSansMouvements() {

        authentifier("GESTIONNAIRE");

        List<Object[]> donnees = List.<Object[]>of(

                new Object[] {
                        aujourdHui,
                        TypeMouvement.ENTREE,
                        25L
                }
        );

        when(mouvementStockRepository
                .calculerStatistiquesJournalieres(
                        any(LocalDateTime.class),
                        any(LocalDateTime.class)
                ))
                .thenReturn(donnees);

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        List<MouvementJournalierDTO> mouvements =
                resultat.getMouvementsJournaliers();

        assertEquals(7, mouvements.size());

        // Les six premiers jours doivent être à zéro
        for (int i = 0; i < 6; i++) {

            assertEquals(0L, mouvements.get(i).getEntrees());
            assertEquals(0L, mouvements.get(i).getSorties());
            assertEquals(0L, mouvements.get(i).getTransferts());
        }

        assertEquals(25L, mouvements.getLast().getEntrees());
        assertEquals(0L, mouvements.getLast().getSorties());
        assertEquals(0L, mouvements.getLast().getTransferts());
    }


    // ==================================================
    // TEST 7 : CONVERSION DES DATES SQL
    // ==================================================

    @Test
    void obtenirStatistiques_ConvertitCorrectementUneDateSql() {

        authentifier("GESTIONNAIRE");

        java.sql.Date dateSql =
                java.sql.Date.valueOf(aujourdHui);

        List<Object[]> donnees = List.<Object[]>of(

                new Object[] {
                        dateSql,
                        TypeMouvement.ENTREE,
                        40L
                }
        );

        when(mouvementStockRepository
                .calculerStatistiquesJournalieres(
                        any(LocalDateTime.class),
                        any(LocalDateTime.class)
                ))
                .thenReturn(donnees);

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(40L, resultat.getTotalEntrees());

        assertEquals(
                aujourdHui,
                resultat.getMouvementsJournaliers()
                        .getLast().getDate()
        );
    }


    // ==================================================
    // TEST 8 : ALERTES DE STOCK
    // ==================================================

    @Test
    void obtenirStatistiques_RetourneLesAlertesStock() {

        authentifier("GESTIONNAIRE");

        when(stockRepository.trouverAlertesStock(
                PageRequest.of(0, 5)
        ))
                .thenReturn(List.of(stockSource));

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(1, resultat.getAlertesStock().size());

        AlerteStockDTO alerte =
                resultat.getAlertesStock().getFirst();

        assertEquals(1L, alerte.getStockId());
        assertEquals(1L, alerte.getProduitId());
        assertEquals("REF001", alerte.getReferenceProduit());
        assertEquals("Clavier", alerte.getNomProduit());

        assertEquals(1L, alerte.getEntrepotId());

        assertEquals(
                "Entrepôt principal",
                alerte.getNomEntrepot()
        );

        assertEquals(5, alerte.getQuantiteDisponible());
        assertEquals(10, alerte.getSeuilMinimal());

        verify(stockRepository)
                .trouverAlertesStock(PageRequest.of(0, 5));
    }


    // ==================================================
    // TEST 9 : DERNIER MOUVEMENT ENTREE
    // ==================================================

    @Test
    void obtenirStatistiques_ConvertitUnMouvementEntree() {

        authentifier("GESTIONNAIRE");

        MouvementStock mouvement = new MouvementStock();

        mouvement.setId(1L);
        mouvement.setType(TypeMouvement.ENTREE);
        mouvement.setQuantite(50);
        mouvement.setStockSource(null);
        mouvement.setStockDestination(stockDestination);
        mouvement.setMotif("Réapprovisionnement");

        mouvement.setDateMouvement(
                aujourdHui.atTime(10, 0)
        );

        when(mouvementStockRepository
                .trouverDerniersMouvements(PageRequest.of(0, 5)))
                .thenReturn(List.of(mouvement));

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(1, resultat.getDerniersMouvements().size());

        DernierMouvementDTO dto =
                resultat.getDerniersMouvements().getFirst();

        assertEquals(1L, dto.getId());
        assertEquals(TypeMouvement.ENTREE, dto.getType());
        assertEquals("Clavier", dto.getNomProduit());
        assertEquals(50, dto.getQuantite());

        assertNull(dto.getEntrepotSource());

        assertEquals(
                "Entrepôt secondaire",
                dto.getEntrepotDestination()
        );

        assertEquals("Réapprovisionnement", dto.getMotif());

        assertEquals(
                aujourdHui.atTime(10, 0),
                dto.getDateMouvement()
        );

        verify(mouvementStockRepository)
                .trouverDerniersMouvements(PageRequest.of(0, 5));
    }


    // ==================================================
    // TEST 10 : DERNIER MOUVEMENT SORTIE
    // ==================================================

    @Test
    void obtenirStatistiques_ConvertitUnMouvementSortie() {

        authentifier("GESTIONNAIRE");

        MouvementStock mouvement = new MouvementStock();

        mouvement.setId(2L);
        mouvement.setType(TypeMouvement.SORTIE);
        mouvement.setQuantite(5);
        mouvement.setStockSource(stockSource);
        mouvement.setStockDestination(null);
        mouvement.setMotif("Livraison client");

        mouvement.setDateMouvement(
                aujourdHui.atTime(11, 0)
        );

        when(mouvementStockRepository
                .trouverDerniersMouvements(PageRequest.of(0, 5)))
                .thenReturn(List.of(mouvement));

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        DernierMouvementDTO dto =
                resultat.getDerniersMouvements().getFirst();

        assertEquals(TypeMouvement.SORTIE, dto.getType());
        assertEquals("Clavier", dto.getNomProduit());
        assertEquals(5, dto.getQuantite());

        assertEquals(
                "Entrepôt principal",
                dto.getEntrepotSource()
        );

        assertNull(dto.getEntrepotDestination());
    }


    // ==================================================
    // TEST 11 : DERNIER MOUVEMENT TRANSFERT
    // ==================================================

    @Test
    void obtenirStatistiques_ConvertitUnMouvementTransfert() {

        authentifier("GESTIONNAIRE");

        MouvementStock mouvement = new MouvementStock();

        mouvement.setId(3L);
        mouvement.setType(TypeMouvement.TRANSFERT);
        mouvement.setQuantite(5);
        mouvement.setStockSource(stockSource);
        mouvement.setStockDestination(stockDestination);
        mouvement.setMotif("Transfert interne");

        mouvement.setDateMouvement(
                aujourdHui.atTime(12, 0)
        );

        when(mouvementStockRepository
                .trouverDerniersMouvements(PageRequest.of(0, 5)))
                .thenReturn(List.of(mouvement));

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        DernierMouvementDTO dto =
                resultat.getDerniersMouvements().getFirst();

        assertEquals(TypeMouvement.TRANSFERT, dto.getType());
        assertEquals("Clavier", dto.getNomProduit());
        assertEquals(5, dto.getQuantite());

        assertEquals(
                "Entrepôt principal",
                dto.getEntrepotSource()
        );

        assertEquals(
                "Entrepôt secondaire",
                dto.getEntrepotDestination()
        );
    }


    // ==================================================
    // TEST 12 : UTILISATEUR NON AUTHENTIFIE
    // ==================================================

    @Test
    void obtenirStatistiques_SansAuthentification_RefuseAcces() {

        SecurityContextHolder.clearContext();

        assertThrows(
                AccessDeniedException.class,
                () -> dashboardService.obtenirStatistiques()
        );

        verifyNoInteractions(
                produitRepository,
                categorieRepository,
                fournisseurRepository,
                entrepotRepository,
                utilisateurRepository,
                stockRepository,
                mouvementStockRepository
        );
    }


    // ==================================================
    // TEST 13 : ROLE NON AUTORISE
    // ==================================================

        @org.junit.jupiter.api.Test
    void obtenirStatistiques_RoleNonAutorise_RefuseAcces() {

        authentifier("USER");

        assertThrows(
                AccessDeniedException.class,
                () -> dashboardService.obtenirStatistiques()
        );

        verifyNoInteractions(
                produitRepository,
                categorieRepository,
                fournisseurRepository,
                entrepotRepository,
                utilisateurRepository,
                stockRepository,
                mouvementStockRepository
        );
    }

}
