
package com.inventory.gestionstock.integration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import com.inventory.gestionstock.dto.DashboardResponseDTO;
import com.inventory.gestionstock.entity.Categorie;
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
import com.inventory.gestionstock.service.DashboardService;

import jakarta.persistence.EntityManager;
import jakarta.servlet.Filter;

@SpringBootTest
@Transactional
class DashboardIntegrationTest {

    @Autowired
    private DashboardService dashboardService;

    @Autowired
    private CategorieRepository categorieRepository;

    @Autowired
    private ProduitRepository produitRepository;

    @Autowired
    private FournisseurRepository fournisseurRepository;

    @Autowired
    private EntrepotRepository entrepotRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private MouvementStockRepository mouvementStockRepository;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    @org.springframework.beans.factory.annotation.Qualifier(
            "springSecurityFilterChain"
    )
    private Filter springSecurityFilterChain;

    private MockMvc mockMvc;

    private MockMvc mockMvcAvecSecurite;

    private static final String URL_DASHBOARD =
            "/api/dashboard/statistiques";


    // ==================================================
    // INITIALISATION
    // ==================================================

    @BeforeEach
    void setUp() {

        SecurityContextHolder.clearContext();

        // Tester le controller avec une authentification simulée
        mockMvc = MockMvcBuilders
                .webAppContextSetup(webApplicationContext)
                .build();

        // Tester également la véritable chaîne de sécurité
        mockMvcAvecSecurite = MockMvcBuilders
                .webAppContextSetup(webApplicationContext)
                .addFilters(springSecurityFilterChain)
                .build();
    }


    @AfterEach
    void tearDown() {

        SecurityContextHolder.clearContext();
    }


    // ==================================================
    // METHODES UTILITAIRES
    // ==================================================

    private void authentifier(String role) {

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        "dashboard-test@test.com",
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


    private Produit creerProduit() {

        String identifiant = UUID.randomUUID().toString();

        Categorie categorie = new Categorie();

        categorie.setNom("DASH-CAT-" + identifiant);
        categorie.setDescription("Catégorie de test Dashboard");

        categorie = categorieRepository.save(categorie);

        Produit produit = new Produit();

        produit.setReference("DASH-PROD-" + identifiant);
        produit.setNom("Produit Dashboard Test");
        produit.setDescription("Produit de test");
        produit.setPrixUnitaire(new BigDecimal("100.00"));
        produit.setCategorie(categorie);
        produit.setActif(true);

        return produitRepository.save(produit);
    }


    private Entrepot creerEntrepot() {

        String identifiant = UUID.randomUUID()
                .toString()
                .substring(0, 20);

        Entrepot entrepot = new Entrepot();

        entrepot.setCode("DASH-" + identifiant);
        entrepot.setNom("Entrepôt Dashboard Test");
        entrepot.setAdresse("Casablanca");
        entrepot.setActif(true);

        return entrepotRepository.save(entrepot);
    }


    private Stock creerStock(
            Produit produit,
            Entrepot entrepot,
            int quantite,
            int seuil) {

        Stock stock = new Stock();

        stock.setProduit(produit);
        stock.setEntrepot(entrepot);
        stock.setQuantiteDisponible(quantite);
        stock.setSeuilMinimal(seuil);

        return stockRepository.save(stock);
    }


    private MouvementStock creerMouvement(
            TypeMouvement type,
            int quantite,
            Stock source,
            Stock destination) {

        MouvementStock mouvement = new MouvementStock();

        mouvement.setType(type);
        mouvement.setQuantite(quantite);
        mouvement.setStockSource(source);
        mouvement.setStockDestination(destination);
        mouvement.setMotif("Mouvement Dashboard Test");

        return mouvementStockRepository.save(mouvement);
    }


    // ==================================================
    // TEST 1 : STATISTIQUES ADMIN
    // ==================================================

    @Test
    void obtenirStatistiques_Admin_RetourneCompteursReels() {

        authentifier("ADMIN");

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertNotNull(resultat);

        assertEquals(
                produitRepository.count(),
                resultat.getTotalProduits()
        );

        assertEquals(
                categorieRepository.count(),
                resultat.getTotalCategories()
        );

        assertEquals(
                fournisseurRepository.count(),
                resultat.getTotalFournisseurs()
        );

        assertEquals(
                entrepotRepository.count(),
                resultat.getTotalEntrepots()
        );

        assertEquals(
                utilisateurRepository.count(),
                resultat.getTotalUtilisateurs()
        );

        assertEquals(
                stockRepository.count(),
                resultat.getTotalStocks()
        );
    }


    // ==================================================
    // TEST 2 : STATISTIQUES GESTIONNAIRE
    // ==================================================

    @Test
    void obtenirStatistiques_Gestionnaire_MasqueCompteursAdmin() {

        authentifier("GESTIONNAIRE");

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertNotNull(resultat);

        assertNull(resultat.getTotalProduits());
        assertNull(resultat.getTotalCategories());
        assertNull(resultat.getTotalFournisseurs());
        assertNull(resultat.getTotalEntrepots());
        assertNull(resultat.getTotalUtilisateurs());

        assertEquals(
                stockRepository.count(),
                resultat.getTotalStocks()
        );

        assertEquals(
                7,
                resultat.getMouvementsJournaliers().size()
        );
    }


    // ==================================================
    // TEST 3 : CALCUL DES STATISTIQUES DE STOCK
    // ==================================================

    @Test
    void obtenirStatistiques_CalculeLesStocksCorrectement() {

        authentifier("ADMIN");

        DashboardResponseDTO avant =
                dashboardService.obtenirStatistiques();

        Produit produit = creerProduit();

        // Stock normal
        creerStock(
                produit,
                creerEntrepot(),
                50,
                10
        );

        // Stock faible
        creerStock(
                produit,
                creerEntrepot(),
                5,
                10
        );

        // Stock épuisé
        creerStock(
                produit,
                creerEntrepot(),
                0,
                10
        );

        entityManager.flush();
        entityManager.clear();

        DashboardResponseDTO apres =
                dashboardService.obtenirStatistiques();

        assertEquals(
                avant.getTotalStocks() + 3,
                apres.getTotalStocks()
        );

        assertEquals(
                avant.getQuantiteTotaleStock() + 55,
                apres.getQuantiteTotaleStock()
        );

        assertEquals(
                avant.getTotalStocksFaibles() + 2,
                apres.getTotalStocksFaibles()
        );

        assertEquals(
                avant.getTotalStocksEpuises() + 1,
                apres.getTotalStocksEpuises()
        );
    }


    // ==================================================
    // TEST 4 : CALCUL DES MOUVEMENTS
    // ==================================================

    @Test
    void obtenirStatistiques_CalculeLesMouvementsCorrectement() {

        authentifier("GESTIONNAIRE");

        DashboardResponseDTO avant =
                dashboardService.obtenirStatistiques();

        Produit produit = creerProduit();

        Stock source = creerStock(
                produit,
                creerEntrepot(),
                100,
                10
        );

        Stock destination = creerStock(
                produit,
                creerEntrepot(),
                50,
                10
        );

        creerMouvement(
                TypeMouvement.ENTREE,
                100,
                null,
                destination
        );

        creerMouvement(
                TypeMouvement.SORTIE,
                30,
                source,
                null
        );

        creerMouvement(
                TypeMouvement.TRANSFERT,
                20,
                source,
                destination
        );

        entityManager.flush();
        entityManager.clear();

        DashboardResponseDTO apres =
                dashboardService.obtenirStatistiques();

        assertEquals(
                avant.getTotalEntrees() + 100,
                apres.getTotalEntrees()
        );

        assertEquals(
                avant.getTotalSorties() + 30,
                apres.getTotalSorties()
        );

        assertEquals(
                avant.getTotalTransferts() + 20,
                apres.getTotalTransferts()
        );

        assertEquals(
                7,
                apres.getMouvementsJournaliers().size()
        );
    }


    // ==================================================
    // TEST 5 : PERIODE DES SEPT DERNIERS JOURS
    // ==================================================

    @Test
    void obtenirStatistiques_RetourneSeptJoursConsecutifs() {

        authentifier("GESTIONNAIRE");

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        LocalDate aujourdHui = LocalDate.now();

        assertEquals(
                aujourdHui.minusDays(6),
                resultat.getDateDebut()
        );

        assertEquals(
                aujourdHui,
                resultat.getDateFin()
        );

        assertEquals(
                7,
                resultat.getMouvementsJournaliers().size()
        );

        for (int i = 0; i < 7; i++) {

            assertEquals(
                    aujourdHui.minusDays(6).plusDays(i),
                    resultat.getMouvementsJournaliers()
                            .get(i).getDate()
            );
        }
    }


    // ==================================================
    // TEST 6 : LIMITATION DES ALERTES
    // ==================================================

    @Test
    void obtenirStatistiques_LimiteLesAlertesACinq() {

        authentifier("ADMIN");

        Produit produit = creerProduit();

        for (int i = 0; i < 7; i++) {

            creerStock(
                    produit,
                    creerEntrepot(),
                    0,
                    10
            );
        }

        entityManager.flush();
        entityManager.clear();

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(
                5,
                resultat.getAlertesStock().size()
        );

        assertTrue(
                resultat.getTotalStocksFaibles() >= 7
        );

        resultat.getAlertesStock().forEach(alerte -> {

            assertNotNull(alerte.getNomProduit());
            assertNotNull(alerte.getNomEntrepot());

            assertTrue(
                    alerte.getQuantiteDisponible()
                            <= alerte.getSeuilMinimal()
            );
        });
    }


    // ==================================================
    // TEST 7 : LIMITATION DES DERNIERS MOUVEMENTS
    // ==================================================

    @Test
    void obtenirStatistiques_LimiteLesMouvementsACinq() {

        authentifier("GESTIONNAIRE");

        Produit produit = creerProduit();

        Stock destination = creerStock(
                produit,
                creerEntrepot(),
                70,
                10
        );

        for (int i = 0; i < 7; i++) {

            creerMouvement(
                    TypeMouvement.ENTREE,
                    10,
                    null,
                    destination
            );
        }

        entityManager.flush();
        entityManager.clear();

        DashboardResponseDTO resultat =
                dashboardService.obtenirStatistiques();

        assertEquals(
                5,
                resultat.getDerniersMouvements().size()
        );

        var mouvements = resultat.getDerniersMouvements();

        for (int i = 0; i < mouvements.size() - 1; i++) {

            var courant = mouvements.get(i);
            var suivant = mouvements.get(i + 1);

            assertFalse(
                    courant.getDateMouvement()
                            .isBefore(suivant.getDateMouvement())
            );

            if (courant.getDateMouvement()
                    .equals(suivant.getDateMouvement())) {

                assertTrue(
                        courant.getId() > suivant.getId()
                );
            }
        }
    }


    // ==================================================
    // TEST 8 : REPONSE HTTP ADMIN
    // ==================================================

    @Test
    void dashboard_Admin_RetourneJsonComplet()
            throws Exception {

        authentifier("ADMIN");

        mockMvc.perform(get(URL_DASHBOARD))

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.totalProduits").isNumber())
                .andExpect(jsonPath("$.totalCategories").isNumber())
                .andExpect(jsonPath("$.totalFournisseurs").isNumber())
                .andExpect(jsonPath("$.totalEntrepots").isNumber())
                .andExpect(jsonPath("$.totalUtilisateurs").isNumber())

                .andExpect(jsonPath("$.totalStocks").isNumber())
                .andExpect(jsonPath("$.quantiteTotaleStock").isNumber())
                .andExpect(jsonPath("$.totalStocksFaibles").isNumber())
                .andExpect(jsonPath("$.totalStocksEpuises").isNumber())

                .andExpect(jsonPath("$.mouvementsJournaliers.length()")
                        .value(7))

                .andExpect(jsonPath("$.alertesStock").isArray())
                .andExpect(jsonPath("$.derniersMouvements").isArray());
    }


    // ==================================================
    // TEST 9 : REPONSE HTTP GESTIONNAIRE
    // ==================================================

    @Test
    void dashboard_Gestionnaire_RetourneJsonFiltre()
            throws Exception {

        authentifier("GESTIONNAIRE");

        mockMvc.perform(get(URL_DASHBOARD))

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.totalProduits")
                        .doesNotHaveJsonPath())

                .andExpect(jsonPath("$.totalCategories")
                        .doesNotHaveJsonPath())

                .andExpect(jsonPath("$.totalFournisseurs")
                        .doesNotHaveJsonPath())

                .andExpect(jsonPath("$.totalEntrepots")
                        .doesNotHaveJsonPath())

                .andExpect(jsonPath("$.totalUtilisateurs")
                        .doesNotHaveJsonPath())

                .andExpect(jsonPath("$.totalStocks").isNumber())
                .andExpect(jsonPath("$.quantiteTotaleStock").isNumber())

                .andExpect(jsonPath("$.mouvementsJournaliers.length()")
                        .value(7))

                .andExpect(jsonPath("$.alertesStock").isArray())
                .andExpect(jsonPath("$.derniersMouvements").isArray());
    }


    // ==================================================
    // TEST 10 : REQUETE SANS AUTHENTIFICATION
    // ==================================================

    @Test
    void dashboard_SansAuthentification_RefuseAcces()
            throws Exception {

        SecurityContextHolder.clearContext();

        mockMvcAvecSecurite.perform(get(URL_DASHBOARD))

                .andExpect(resultat -> {

                    int statut =
                            resultat.getResponse().getStatus();

                    assertTrue(
                            statut == 401 || statut == 403,
                            "Un accès non authentifié doit être refusé"
                    );
                });
    }

}
