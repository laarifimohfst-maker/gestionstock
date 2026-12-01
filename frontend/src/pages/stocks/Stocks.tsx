import { useEffect, useState } from 'react'

import {
    Boxes,
    Package,
    PackageX,
    TriangleAlert,
    Warehouse,
    RefreshCw,
    Plus,
    Search,
    X,
    Settings2,
    LoaderCircle,
    CircleAlert,
    CheckCircle,
    FolderOpen,
    SearchX,
    type LucideIcon
} from 'lucide-react'

import {
    obtenirTousLesStocks,
    creerStock,
    modifierSeuilMinimal
} from '../../services/stockService'

import type {
    Stock,
    StockRequest,
    StockSeuilRequest,
    StatutStock,
    FiltreStock
} from '../../types/stock.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import StockForm from './StockForm'
import StockSeuilForm from './StockSeuilForm'

import './Stocks.css'

interface StatCardProps {
    titre: string
    valeur: number | string
    icone: LucideIcon
    couleur: string
}

const StatCard = ({
    titre,
    valeur,
    icone: Icone,
    couleur
}: StatCardProps) => (

    <article className="stock-stat-card">

        <div className={`stock-stat-icon stock-icon-${couleur}`}>
            <Icone size={25} />
        </div>

        <div>
            <span>{titre}</span>
            <strong>{valeur}</strong>
        </div>

    </article>
)

const obtenirStatut = (stock: Stock): StatutStock => {

    if (stock.quantiteDisponible === 0) {
        return 'EPUISE'
    }

    if (stock.quantiteDisponible <= stock.seuilMinimal) {
        return 'FAIBLE'
    }

    return 'NORMAL'
}

const libellesStatuts: Record<StatutStock, string> = {
    NORMAL: 'Normal',
    FAIBLE: 'Stock faible',
    EPUISE: 'Épuisé'
}

const normaliserTexte = (texte: string): string =>
    texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

const formaterDate = (date: string): string => {

    if (!date) return '—'

    const valeur = new Date(date)

    if (Number.isNaN(valeur.getTime())) return '—'

    return valeur.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

const Stocks = () => {

    const [stocks, setStocks] = useState<Stock[]>([])

    const [chargement, setChargement] = useState(true)

    const [donneesChargees, setDonneesChargees] =
        useState(false)

    const [actualisation, setActualisation] = useState(0)

    const [erreur, setErreur] = useState<string | null>(null)

    const [succes, setSucces] = useState<string | null>(null)

    const [recherche, setRecherche] = useState('')

    const [filtreEntrepot, setFiltreEntrepot] =
        useState('TOUS')

    const [filtreStatut, setFiltreStatut] =
        useState<FiltreStock>('TOUS')

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [stockSelectionne, setStockSelectionne] =
        useState<Stock | null>(null)

    // Chargement des stocks

    useEffect(() => {

        let ignore = false

        obtenirTousLesStocks()
            .then(donnees => {

                if (!ignore) {
                    setStocks(donnees)
                    setDonneesChargees(true)
                }
            })
            .catch((error: unknown) => {

                if (!ignore) {
                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de récupérer les stocks.'
                        )
                    )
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

    }, [actualisation])

    // Fermeture automatique des notifications

    useEffect(() => {

        if (!succes) return

        const timeout = window.setTimeout(() => {
            setSucces(null)
        }, 5000)

        return () => window.clearTimeout(timeout)

    }, [succes])

    const actualiserStocks = (): void => {

        setChargement(true)
        setErreur(null)
        setActualisation(precedente => precedente + 1)
    }

    // Statistiques

    const quantiteTotale = stocks.reduce(
        (total, stock) => total + stock.quantiteDisponible,
        0
    )

    const totalFaibles = stocks.filter(
        stock => obtenirStatut(stock) === 'FAIBLE'
    ).length

    const totalEpuises = stocks.filter(
        stock => obtenirStatut(stock) === 'EPUISE'
    ).length

    // Liste unique des entrepôts présents dans les stocks

    const entrepots = Array.from(
        new Map(
            stocks.map(stock => [
                stock.entrepotId,
                {
                    id: stock.entrepotId,
                    nom: stock.entrepotNom,
                    code: stock.entrepotCode
                }
            ])
        ).values()
    ).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

    // Recherche et filtres

    const rechercheNormalisee = normaliserTexte(recherche)

    const stocksFiltres = stocks.filter(stock => {

        const correspondRecherche = [
            stock.produitNom,
            stock.produitReference,
            stock.entrepotNom,
            stock.entrepotCode
        ].some(champ =>
            normaliserTexte(champ).includes(rechercheNormalisee)
        )

        const correspondEntrepot =
            filtreEntrepot === 'TOUS' ||
            String(stock.entrepotId) === filtreEntrepot

        const correspondStatut =
            filtreStatut === 'TOUS' ||
            obtenirStatut(stock) === filtreStatut

        return (
            correspondRecherche &&
            correspondEntrepot &&
            correspondStatut
        )
    })

    const reinitialiserFiltres = (): void => {

        setRecherche('')
        setFiltreEntrepot('TOUS')
        setFiltreStatut('TOUS')
    }

    // Création

    const ouvrirAjout = (): void => {

        setSucces(null)
        setFormulaireOuvert(true)
    }

    const enregistrerStock = async (
        donnees: StockRequest
    ): Promise<void> => {

        const nouveauStock = await creerStock(donnees)

        setStocks(precedents => [
            ...precedents.filter(s => s.id !== nouveauStock.id),
            nouveauStock
        ])

        setFormulaireOuvert(false)

        setSucces(
            `Le stock du produit « ${nouveauStock.produitNom} » ` +
            'a été créé avec succès.'
        )

        reinitialiserFiltres()
        actualiserStocks()
    }

    // Modification du seuil

    const ouvrirModification = (stock: Stock): void => {

        setSucces(null)
        setStockSelectionne(stock)
    }

    const enregistrerSeuil = async (
        donnees: StockSeuilRequest
    ): Promise<void> => {

        if (!stockSelectionne) return

        const stockModifie = await modifierSeuilMinimal(
            stockSelectionne.id,
            donnees
        )

        setStocks(precedents =>
            precedents.map(stock =>
                stock.id === stockModifie.id
                    ? stockModifie
                    : stock
            )
        )

        setStockSelectionne(null)

        setSucces('Le seuil minimal a été modifié avec succès.')

        actualiserStocks()
    }

    return (

        <div className="stocks-page">

            <header className="stocks-header">

                <div>
                    <h1>Gestion des stocks</h1>
                    <p>
                        Suivez les quantités disponibles
                        et configurez les seuils d’alerte.
                    </p>
                </div>

                <div className="stocks-header-actions">

                    <button
                        type="button"
                        className="stock-secondary-button"
                        onClick={actualiserStocks}
                        disabled={chargement}
                    >
                        <RefreshCw
                            size={18}
                            className={chargement ? 'stock-spinner' : ''}
                        />

                        {chargement
                            ? 'Chargement...'
                            : 'Actualiser'}
                    </button>

                    <button
                        type="button"
                        className="stock-primary-button"
                        onClick={ouvrirAjout}
                        disabled={chargement || !donneesChargees}
                    >
                        <Plus size={20} />
                        Créer un stock
                    </button>

                </div>

            </header>

            {succes && (
                <div className="stock-success-banner" role="status">

                    <CheckCircle size={22} />
                    <span>{succes}</span>

                    <button
                        type="button"
                        className="stock-close-button"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >
                        <X size={18} />
                    </button>

                </div>
            )}

            <div className="stocks-stats">

                <StatCard
                    titre="Total des stocks"
                    valeur={donneesChargees ? stocks.length : '—'}
                    icone={Boxes}
                    couleur="blue"
                />

                <StatCard
                    titre="Quantité totale"
                    valeur={donneesChargees
                        ? quantiteTotale.toLocaleString('fr-FR')
                        : '—'}
                    icone={Package}
                    couleur="green"
                />

                <StatCard
                    titre="Stocks faibles"
                    valeur={donneesChargees ? totalFaibles : '—'}
                    icone={TriangleAlert}
                    couleur="orange"
                />

                <StatCard
                    titre="Stocks épuisés"
                    valeur={donneesChargees ? totalEpuises : '—'}
                    icone={PackageX}
                    couleur="red"
                />

            </div>

            {donneesChargees &&
                totalFaibles + totalEpuises > 0 && (

                    <div className="stock-warning stock-alert-summary">

                        <TriangleAlert size={22} />

                        <div>
                            <strong>Alertes de stock</strong>
                            <p>
                                {totalFaibles} stock(s) faible(s)
                                {' et '}
                                {totalEpuises} stock(s) épuisé(s).
                                Vérifiez les besoins de réapprovisionnement.
                            </p>
                        </div>

                    </div>
                )}

            {erreur && (
                <div className="stock-error-banner" role="alert">

                    <CircleAlert size={22} />

                    <div>
                        <strong>Une erreur est survenue</strong>
                        <p>{erreur}</p>

                        {donneesChargees && (
                            <p>
                                Les dernières données disponibles
                                restent affichées.
                            </p>
                        )}
                    </div>

                </div>
            )}

            <section
                className="stocks-panel"
                aria-busy={chargement}
            >

                <div className="stocks-panel-header">

                    <div className="stocks-panel-title">
                        <Boxes size={22} />
                        <h2>Liste des stocks</h2>
                    </div>

                    {donneesChargees && (
                        <span className="stocks-count">
                            {stocks.length} stock(s)
                        </span>
                    )}

                </div>

                {donneesChargees && (

                    <div className="stocks-toolbar">

                        <div className="stocks-search">

                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Rechercher un produit ou un entrepôt..."
                                aria-label="Rechercher un stock"
                                value={recherche}
                                onChange={event =>
                                    setRecherche(event.target.value)
                                }
                            />

                        </div>

                        <select
                            aria-label="Filtrer par entrepôt"
                            value={filtreEntrepot}
                            onChange={event =>
                                setFiltreEntrepot(event.target.value)
                            }
                        >
                            <option value="TOUS">
                                Tous les entrepôts
                            </option>

                            {entrepots.map(entrepot => (
                                <option
                                    key={entrepot.id}
                                    value={entrepot.id}
                                >
                                    {entrepot.nom}
                                </option>
                            ))}

                        </select>

                        <select
                            aria-label="Filtrer par statut"
                            value={filtreStatut}
                            onChange={event =>
                                setFiltreStatut(
                                    event.target.value as FiltreStock
                                )
                            }
                        >
                            <option value="TOUS">Tous les statuts</option>
                            <option value="NORMAL">Normal</option>
                            <option value="FAIBLE">Stock faible</option>
                            <option value="EPUISE">Épuisé</option>
                        </select>

                        <button
                            type="button"
                            className="stock-secondary-button"
                            onClick={reinitialiserFiltres}
                        >
                            <X size={17} />
                            Réinitialiser
                        </button>

                        <span
                            className="stocks-result-count"
                            aria-live="polite"
                        >
                            {stocksFiltres.length} résultat(s)
                            sur {stocks.length}
                        </span>

                    </div>

                )}

                {chargement && !donneesChargees && (
                    <div className="stocks-state" role="status">

                        <LoaderCircle
                            size={40}
                            className="stock-spinner"
                        />

                        <h3>Chargement des stocks</h3>
                        <p>Récupération des données en cours...</p>

                    </div>
                )}

                {!chargement && erreur && !donneesChargees && (
                    <div className="stocks-state">

                        <CircleAlert size={40} />
                        <h3>Chargement impossible</h3>
                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="stock-secondary-button"
                            onClick={actualiserStocks}
                        >
                            <RefreshCw size={18} />
                            Réessayer
                        </button>

                    </div>
                )}

                {donneesChargees && stocks.length === 0 && (
                    <div className="stocks-state">

                        <FolderOpen size={44} />
                        <h3>Aucun stock disponible</h3>
                        <p>Associez un produit à un entrepôt pour commencer.</p>

                        <button
                            type="button"
                            className="stock-primary-button"
                            onClick={ouvrirAjout}
                            disabled={chargement}
                        >
                            <Plus size={18} />
                            Créer un stock
                        </button>

                    </div>
                )}

                {donneesChargees &&
                    stocks.length > 0 &&
                    stocksFiltres.length === 0 && (

                        <div className="stocks-state">

                            <SearchX size={44} />
                            <h3>Aucun résultat trouvé</h3>
                            <p>Aucun stock ne correspond aux filtres.</p>

                            <button
                                type="button"
                                className="stock-secondary-button"
                                onClick={reinitialiserFiltres}
                            >
                                Réinitialiser les filtres
                            </button>

                        </div>

                    )}

                {donneesChargees && stocksFiltres.length > 0 && (

                    <div className="stocks-table-container">

                        <table className="stocks-table">

                            <thead>
                                <tr>
                                    <th scope="col">Produit</th>
                                    <th scope="col">Entrepôt</th>
                                    <th scope="col">Quantité</th>
                                    <th scope="col">Seuil minimal</th>
                                    <th scope="col">Statut</th>
                                    <th scope="col">Mise à jour</th>
                                    <th scope="col">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {stocksFiltres.map(stock => {

                                    const statut = obtenirStatut(stock)

                                    return (

                                        <tr key={stock.id}>

                                            <td>
                                                <div className="stock-product">

                                                    <div className="stock-row-icon">
                                                        <Package size={19} />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {stock.produitNom}
                                                        </strong>

                                                        <small>
                                                            {stock.produitReference}
                                                        </small>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="stock-warehouse">

                                                    <Warehouse size={18} />

                                                    <div>
                                                        <strong>
                                                            {stock.entrepotNom}
                                                        </strong>

                                                        <small>
                                                            {stock.entrepotCode}
                                                        </small>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <strong
                                                    className={
                                                        `stock-quantity stock-quantity-${statut.toLowerCase()}`
                                                    }
                                                >
                                                    {stock.quantiteDisponible
                                                        .toLocaleString('fr-FR')}
                                                </strong>
                                            </td>

                                            <td>
                                                {stock.seuilMinimal
                                                    .toLocaleString('fr-FR')}
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        `stock-badge stock-badge-${statut.toLowerCase()}`
                                                    }
                                                >
                                                    <span className="stock-status-dot" />
                                                    {libellesStatuts[statut]}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="stock-date">
                                                    {formaterDate(stock.dateMiseAJour)}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="stock-edit-button"
                                                    onClick={() =>
                                                        ouvrirModification(stock)
                                                    }
                                                    disabled={chargement}
                                                    title="Modifier le seuil minimal"
                                                    aria-label={
                                                        `Modifier le seuil de ${stock.produitNom} dans ${stock.entrepotNom}`
                                                    }
                                                >
                                                    <Settings2 size={18} />
                                                </button>
                                            </td>

                                        </tr>

                                    )
                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

            {formulaireOuvert && (

                <StockForm
                    stocks={stocks}
                    onFermer={() => setFormulaireOuvert(false)}
                    onEnregistrer={enregistrerStock}
                />

            )}

            {stockSelectionne && (

                <StockSeuilForm
                    key={stockSelectionne.id}
                    stock={stockSelectionne}
                    onFermer={() => setStockSelectionne(null)}
                    onEnregistrer={enregistrerSeuil}
                />

            )}

        </div>
    )
}

export default Stocks