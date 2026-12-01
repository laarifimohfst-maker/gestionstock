
// ==================================================
// TYPES DE MOUVEMENTS DE STOCK
// ==================================================

export type TypeMouvement =
    | "ENTREE"
    | "SORTIE"
    | "TRANSFERT";


// ==================================================
// STATISTIQUES JOURNALIERES
// ==================================================

export interface MouvementJournalier {

    date: string;

    entrees: number;

    sorties: number;

    transferts: number;
}


// ==================================================
// ALERTES DE STOCK
// ==================================================

export interface AlerteStock {

    stockId: number;

    produitId: number;

    referenceProduit: string;

    nomProduit: string;

    entrepotId: number;

    nomEntrepot: string;

    quantiteDisponible: number;

    seuilMinimal: number;
}


// ==================================================
// DERNIERS MOUVEMENTS
// ==================================================

export interface DernierMouvement {

    id: number;

    nomProduit: string | null;

    type: TypeMouvement;

    quantite: number;

    entrepotSource: string | null;

    entrepotDestination: string | null;

    motif: string | null;

    dateMouvement: string;
}


// ==================================================
// REPONSE COMPLETE DU DASHBOARD
// ==================================================

export interface DashboardResponse {

    // Statistiques réservées à l'administrateur
    totalProduits?: number;

    totalCategories?: number;

    totalFournisseurs?: number;

    totalEntrepots?: number;

    totalUtilisateurs?: number;


    // Statistiques communes aux deux rôles
    totalStocks: number;

    quantiteTotaleStock: number;

    totalStocksFaibles: number;

    totalStocksEpuises: number;


    // Période des statistiques
    dateDebut: string;

    dateFin: string;


    // Quantités des mouvements
    totalEntrees: number;

    totalSorties: number;

    totalTransferts: number;


    // Données du graphique
    mouvementsJournaliers: MouvementJournalier[];


    // Alertes de stock
    alertesStock: AlerteStock[];


    // Historique récent des mouvements
    derniersMouvements: DernierMouvement[];
}
