
import { useEffect, useState } from 'react'

import {
    Package,
    Layers,
    Truck,
    Warehouse,
    Users,
    Boxes,
    PackageCheck,
    PackageX,
    TriangleAlert,
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    type LucideIcon
} from 'lucide-react'

import { useAuth } from '../../contexts/useAuth'

import { obtenirStatistiques } from '../../services/dashboardService'

import type {
    DashboardResponse,
    TypeMouvement
} from '../../types/dashboard.types'

import MouvementsChart from './MouvementsChart'

import './Dashboard.css'


// ==================================================
// COMPOSANT CARTE STATISTIQUE
// ==================================================

interface StatCardProps {
    titre: string
    valeur: number
    icone: LucideIcon
    couleur: string
}

const StatCard = ({
    titre,
    valeur,
    icone: Icone,
    couleur
}: StatCardProps) => {

    return (
        <article className="dashboard-stat-card">

            <div className={`dashboard-stat-icon ${couleur}`}>
                <Icone size={24} />
            </div>

            <div className="dashboard-stat-content">

                <span className="dashboard-stat-label">
                    {titre}
                </span>

                <strong className="dashboard-stat-value">
                    {valeur.toLocaleString('fr-FR')}
                </strong>

            </div>

        </article>
    )
}


// ==================================================
// FORMATAGE DES DATES
// ==================================================

const formaterDate = (date: string): string => {

    return new Date(`${date}T00:00:00`)
        .toLocaleDateString('fr-FR')
}

const formaterDateHeure = (date: string): string => {

    return new Date(date).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}


// ==================================================
// LIBELLES DES MOUVEMENTS
// ==================================================

const libellesMouvements: Record<TypeMouvement, string> = {
    ENTREE: 'Entrée',
    SORTIE: 'Sortie',
    TRANSFERT: 'Transfert'
}

const messageErreur =
    'Impossible de récupérer les statistiques. ' +
    'Vérifiez votre connexion et réessayez.'


// ==================================================
// COMPOSANT PRINCIPAL DASHBOARD
// ==================================================

const Dashboard = () => {

    const { user } = useAuth()

    const [statistiques, setStatistiques] =
        useState<DashboardResponse | null>(null)

    const [chargement, setChargement] = useState(true)

    const [erreur, setErreur] = useState<string | null>(null)

    const [derniereActualisation, setDerniereActualisation] =
        useState<Date | null>(null)

    const estAdmin = user?.role === 'ADMIN'


    // ==============================================
    // CHARGEMENT INITIAL
    // ==============================================

    useEffect(() => {

        let ignore = false

        obtenirStatistiques()

            .then((donnees) => {

                if (!ignore) {

                    setStatistiques(donnees)

                    setDerniereActualisation(new Date())
                }
            })

            .catch((error) => {

                if (!ignore) {

                    console.error(
                        'Erreur de récupération du Dashboard :',
                        error
                    )

                    setErreur(messageErreur)
                }
            })

            .finally(() => {

                if (!ignore) {

                    setChargement(false)
                }
            })

        return () => {

            ignore = true
        }

    }, [])


    // ==============================================
    // ACTUALISATION MANUELLE
    // ==============================================

    const chargerStatistiques = async (): Promise<void> => {

        setChargement(true)
        setErreur(null)

        try {

            const donnees = await obtenirStatistiques()

            setStatistiques(donnees)

            setDerniereActualisation(new Date())

        } catch (error) {

            console.error(
                'Erreur de récupération du Dashboard :',
                error
            )

            setErreur(messageErreur)

        } finally {

            setChargement(false)
        }
    }


    // ==============================================
    // ETAT DE CHARGEMENT INITIAL
    // ==============================================

    if (chargement && !statistiques) {

        return (
            <div className="dashboard-state">

                <LoaderCircle
                    size={42}
                    className="dashboard-spinner"
                />

                <h2>Chargement du tableau de bord</h2>

                <p>Récupération des statistiques en cours...</p>

            </div>
        )
    }


    // ==============================================
    // ETAT D'ERREUR INITIAL
    // ==============================================

    if (erreur && !statistiques) {

        return (
            <div className="dashboard-state dashboard-error">

                <CircleAlert size={42} />

                <h2>Une erreur est survenue</h2>

                <p role="alert">{erreur}</p>

                <button
                    type="button"
                    className="dashboard-refresh-button"
                    onClick={() => void chargerStatistiques()}
                >
                    <RefreshCw size={18} />
                    Réessayer
                </button>

            </div>
        )
    }

    if (!statistiques) {
        return null
    }


    // ==============================================
    // AFFICHAGE PRINCIPAL
    // ==============================================

    return (
        <div className="dashboard">

            {/* EN-TETE */}

            <header className="dashboard-header">

                <div>

                    <h1>Tableau de bord</h1>

                    <p>
                        Vue d'ensemble de votre gestion de stock
                    </p>

                    {derniereActualisation && (
                        <small className="dashboard-last-update">

                            Dernière actualisation :{' '}

                            {derniereActualisation
                                .toLocaleTimeString('fr-FR')}

                        </small>
                    )}

                </div>

                <button
                    type="button"
                    className="dashboard-refresh-button"
                    onClick={() => void chargerStatistiques()}
                    disabled={chargement}
                >

                    <RefreshCw
                        size={18}
                        className={
                            chargement
                                ? 'dashboard-spinner'
                                : ''
                        }
                    />

                    {chargement
                        ? 'Actualisation...'
                        : 'Actualiser'}

                </button>

            </header>


            {/* ERREUR PENDANT UNE ACTUALISATION */}

            {erreur && (
                <div
                    className="dashboard-error-banner"
                    role="alert"
                >
                    <CircleAlert size={20} />

                    <span>
                        {erreur} Les dernières données
                        disponibles restent affichées.
                    </span>
                </div>
            )}


            {/* STATISTIQUES ADMINISTRATEUR */}

            {estAdmin && (

                <section className="dashboard-section">

                    <h2>Statistiques générales</h2>

                    <div className="dashboard-stats-grid">

                        <StatCard
                            titre="Produits"
                            valeur={statistiques.totalProduits ?? 0}
                            icone={Package}
                            couleur="blue"
                        />

                        <StatCard
                            titre="Catégories"
                            valeur={statistiques.totalCategories ?? 0}
                            icone={Layers}
                            couleur="purple"
                        />

                        <StatCard
                            titre="Fournisseurs"
                            valeur={statistiques.totalFournisseurs ?? 0}
                            icone={Truck}
                            couleur="cyan"
                        />

                        <StatCard
                            titre="Entrepôts"
                            valeur={statistiques.totalEntrepots ?? 0}
                            icone={Warehouse}
                            couleur="indigo"
                        />

                        <StatCard
                            titre="Utilisateurs"
                            valeur={statistiques.totalUtilisateurs ?? 0}
                            icone={Users}
                            couleur="slate"
                        />

                    </div>

                </section>
            )}


            {/* STATISTIQUES COMMUNES */}

            <section className="dashboard-section">

                <h2>Situation des stocks</h2>

                <div className="dashboard-stats-grid">

                    <StatCard
                        titre="Total stocks"
                        valeur={statistiques.totalStocks}
                        icone={Boxes}
                        couleur="blue"
                    />

                    <StatCard
                        titre="Quantité totale"
                        valeur={statistiques.quantiteTotaleStock}
                        icone={PackageCheck}
                        couleur="green"
                    />

                    <StatCard
                        titre="Stocks faibles"
                        valeur={statistiques.totalStocksFaibles}
                        icone={TriangleAlert}
                        couleur="orange"
                    />

                    <StatCard
                        titre="Stocks épuisés"
                        valeur={statistiques.totalStocksEpuises}
                        icone={PackageX}
                        couleur="red"
                    />

                </div>

            </section>


            {/* STATISTIQUES DES MOUVEMENTS */}

            <section className="dashboard-section">

                <div className="dashboard-section-heading">

                    <h2>Mouvements de stock</h2>

                    <span className="dashboard-period">

                        Du {formaterDate(statistiques.dateDebut)}

                        {' au '}

                        {formaterDate(statistiques.dateFin)}

                    </span>

                </div>

                <div className="dashboard-stats-grid">

                    <StatCard
                        titre="Total entrées"
                        valeur={statistiques.totalEntrees}
                        icone={ArrowDownLeft}
                        couleur="green"
                    />

                    <StatCard
                        titre="Total sorties"
                        valeur={statistiques.totalSorties}
                        icone={ArrowUpRight}
                        couleur="red"
                    />

                    <StatCard
                        titre="Total transferts"
                        valeur={statistiques.totalTransferts}
                        icone={ArrowLeftRight}
                        couleur="blue"
                    />

                </div>

            </section>


            {/* GRAPHIQUE DES MOUVEMENTS */}

            <MouvementsChart
                mouvements={statistiques.mouvementsJournaliers}
            />


            {/* ALERTES DE STOCK */}

            <section className="dashboard-panel">

                <div className="dashboard-panel-header">

                    <TriangleAlert
                        size={22}
                        className="dashboard-warning-icon"
                    />

                    <h2>Alertes de stock</h2>

                </div>

                {statistiques.alertesStock.length === 0 ? (

                    <div className="dashboard-empty">

                        <PackageCheck size={36} />

                        <p>Aucune alerte de stock.</p>

                    </div>

                ) : (

                    <div className="dashboard-table-container">

                        <table className="dashboard-table">

                            <thead>
                                <tr>
                                    <th>Référence</th>
                                    <th>Produit</th>
                                    <th>Entrepôt</th>
                                    <th>Disponible</th>
                                    <th>Seuil minimal</th>
                                    <th>État</th>
                                </tr>
                            </thead>

                            <tbody>

                                {statistiques.alertesStock.map(
                                    (alerte) => (

                                        <tr key={alerte.stockId}>

                                            <td>
                                                {alerte.referenceProduit}
                                            </td>

                                            <td>
                                                {alerte.nomProduit}
                                            </td>

                                            <td>
                                                {alerte.nomEntrepot}
                                            </td>

                                            <td className="dashboard-bold">
                                                {alerte.quantiteDisponible}
                                            </td>

                                            <td>
                                                {alerte.seuilMinimal}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        `dashboard-badge ${
                                                            alerte.quantiteDisponible === 0
                                                                ? 'badge-red'
                                                                : 'badge-orange'
                                                        }`
                                                    }
                                                >

                                                    {alerte.quantiteDisponible === 0
                                                        ? 'Épuisé'
                                                        : 'Faible'}

                                                </span>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>


            {/* DERNIERS MOUVEMENTS */}

            <section className="dashboard-panel">

                <div className="dashboard-panel-header">

                    <ArrowLeftRight size={22} />

                    <h2>Derniers mouvements</h2>

                </div>

                {statistiques.derniersMouvements.length === 0 ? (

                    <div className="dashboard-empty">

                        <Boxes size={36} />

                        <p>Aucun mouvement enregistré.</p>

                    </div>

                ) : (

                    <div className="dashboard-table-container">

                        <table className="dashboard-table">

                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Type</th>
                                    <th>Quantité</th>
                                    <th>Source</th>
                                    <th>Destination</th>
                                    <th>Motif</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {statistiques.derniersMouvements.map(
                                    (mouvement) => (

                                        <tr key={mouvement.id}>

                                            <td>
                                                {mouvement.nomProduit ?? '—'}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        `dashboard-badge ${
                                                            mouvement.type === 'ENTREE'
                                                                ? 'badge-green'
                                                                : mouvement.type === 'SORTIE'
                                                                    ? 'badge-red'
                                                                    : 'badge-blue'
                                                        }`
                                                    }
                                                >

                                                    {libellesMouvements[
                                                        mouvement.type
                                                    ]}

                                                </span>

                                            </td>

                                            <td className="dashboard-bold">
                                                {mouvement.quantite}
                                            </td>

                                            <td>
                                                {mouvement.entrepotSource ?? '—'}
                                            </td>

                                            <td>
                                                {mouvement.entrepotDestination ?? '—'}
                                            </td>

                                            <td>
                                                {mouvement.motif ?? '—'}
                                            </td>

                                            <td>
                                                {formaterDateHeure(
                                                    mouvement.dateMouvement
                                                )}
                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    )
}

export default Dashboard
