import { useEffect, useState } from 'react'

import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    RefreshCw,
    History,
    Search,
    SearchX,
    X,
    Eye,
    Package,
    LoaderCircle,
    CircleAlert,
    CheckCircle,
    FolderOpen,
    type LucideIcon
} from 'lucide-react'

import {
    obtenirTousLesMouvements,
    effectuerMouvement
} from '../../services/mouvementService'

import type {
    Mouvement,
    MouvementRequest,
    TypeMouvement,
    FiltreMouvement
} from '../../types/mouvement.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import MouvementForm from './MouvementForm'
import MouvementDetails from './MouvementDetails'

import './Mouvements.css'

const libelles: Record<TypeMouvement, string> = {
    ENTREE: 'Entrée',
    SORTIE: 'Sortie',
    TRANSFERT: 'Transfert'
}

const icones: Record<TypeMouvement, LucideIcon> = {
    ENTREE: ArrowDownLeft,
    SORTIE: ArrowUpRight,
    TRANSFERT: ArrowLeftRight
}

const couleurs: Record<TypeMouvement, string> = {
    ENTREE: 'green',
    SORTIE: 'red',
    TRANSFERT: 'blue'
}

interface StatCardProps {
    titre: string
    valeur: number | string
    description: string
    icone: LucideIcon
    couleur: string
}

const StatCard = ({
    titre,
    valeur,
    description,
    icone: Icone,
    couleur
}: StatCardProps) => (

    <article className="mouvement-stat-card">

        <div className={`mouvement-icon mouvement-icon-${couleur}`}>
            <Icone size={25} />
        </div>

        <div>
            <span>{titre}</span>
            <strong>{valeur}</strong>
            <small>{description}</small>
        </div>

    </article>
)

const normaliser = (texte: string): string =>
    texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

const formaterDate = (date: string): string => {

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

const Mouvements = () => {

    const [mouvements, setMouvements] =
        useState<Mouvement[]>([])

    const [chargement, setChargement] = useState(true)

    const [donneesChargees, setDonneesChargees] =
        useState(false)

    const [actualisation, setActualisation] = useState(0)

    const [erreur, setErreur] =
        useState<string | null>(null)

    const [succes, setSucces] =
        useState<string | null>(null)

    const [recherche, setRecherche] = useState('')

    const [filtreType, setFiltreType] =
        useState<FiltreMouvement>('TOUS')

    const [dateDebut, setDateDebut] = useState('')
    const [dateFin, setDateFin] = useState('')

    const [typeFormulaire, setTypeFormulaire] =
        useState<TypeMouvement | null>(null)

    const [mouvementSelectionne, setMouvementSelectionne] =
        useState<Mouvement | null>(null)

    useEffect(() => {

        let ignore = false

        obtenirTousLesMouvements()
            .then(donnees => {

                if (!ignore) {
                    setMouvements(donnees)
                    setDonneesChargees(true)
                }
            })
            .catch((error: unknown) => {

                if (!ignore) {
                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de récupérer les mouvements.'
                        )
                    )
                }
            })
            .finally(() => {
                if (!ignore) setChargement(false)
            })

        return () => {
            ignore = true
        }

    }, [actualisation])

    useEffect(() => {

        if (!succes) return

        const timeout = window.setTimeout(() => {
            setSucces(null)
        }, 5000)

        return () => window.clearTimeout(timeout)

    }, [succes])

    const actualiser = (): void => {

        setChargement(true)
        setErreur(null)
        setActualisation(precedente => precedente + 1)
    }

    const ouvrirFormulaire = (type: TypeMouvement): void => {

        setSucces(null)
        setTypeFormulaire(type)
    }

    const reinitialiserFiltres = (): void => {

        setRecherche('')
        setFiltreType('TOUS')
        setDateDebut('')
        setDateFin('')
    }

    const enregistrerMouvement = async (
        donnees: MouvementRequest
    ): Promise<void> => {

        const mouvement = await effectuerMouvement(donnees)

        setMouvements(precedents => [
            mouvement,
            ...precedents.filter(m => m.id !== mouvement.id)
        ])

        setTypeFormulaire(null)

        setSucces(
            `${libelles[mouvement.type]} de ${mouvement.quantite} ` +
            'unité(s) enregistrée avec succès.'
        )

        reinitialiserFiltres()
        actualiser()
    }

    const totalParType = (type: TypeMouvement): number =>
        mouvements
            .filter(mouvement => mouvement.type === type)
            .reduce(
                (total, mouvement) => total + mouvement.quantite,
                0
            )

    const totalEntrees = totalParType('ENTREE')
    const totalSorties = totalParType('SORTIE')
    const totalTransferts = totalParType('TRANSFERT')

    const rechercheNormalisee = normaliser(recherche)

    const datesInvalides =
        !!dateDebut &&
        !!dateFin &&
        dateDebut > dateFin

    const mouvementsFiltres = mouvements.filter(mouvement => {

        const correspondRecherche = [

            String(mouvement.id),
            mouvement.produitNom ?? '',
            mouvement.produitReference ?? '',
            mouvement.entrepotSource ?? '',
            mouvement.entrepotDestination ?? '',
            mouvement.motif ?? '',
            libelles[mouvement.type]

        ].some(champ =>
            normaliser(champ).includes(rechercheNormalisee)
        )

        const correspondType =
            filtreType === 'TOUS' ||
            mouvement.type === filtreType

        const date = mouvement.dateMouvement.slice(0, 10)

        const correspondDate =
            (!dateDebut || date >= dateDebut) &&
            (!dateFin || date <= dateFin)

        return (
            !datesInvalides &&
            correspondRecherche &&
            correspondType &&
            correspondDate
        )
    })

    return (

        <div className="mouvements-page">

            <header className="mouvements-header">

                <div>
                    <h1>Mouvements de stock</h1>
                    <p>
                        Gérez les entrées, sorties et transferts
                        de marchandises.
                    </p>
                </div>

                <button
                    type="button"
                    className="mouvement-secondary-button"
                    onClick={actualiser}
                    disabled={chargement}
                >
                    <RefreshCw
                        size={18}
                        className={
                            chargement ? 'mouvement-spinner' : ''
                        }
                    />
                    Actualiser
                </button>

            </header>

            {succes && (

                <div className="mouvement-success" role="status">

                    <CheckCircle size={22} />

                    <span>{succes}</span>

                    <button
                        type="button"
                        className="mouvement-close"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            <div className="mouvements-quick-actions">

                <button
                    type="button"
                    className="mouvement-action green"
                    onClick={() => ouvrirFormulaire('ENTREE')}
                    disabled={chargement}
                >

                    <div className="mouvement-icon mouvement-icon-green">
                        <ArrowDownLeft size={28} />
                    </div>

                    <div>
                        <strong>Nouvelle entrée</strong>
                        <span>Ajouter des marchandises</span>
                    </div>

                </button>

                <button
                    type="button"
                    className="mouvement-action red"
                    onClick={() => ouvrirFormulaire('SORTIE')}
                    disabled={chargement}
                >

                    <div className="mouvement-icon mouvement-icon-red">
                        <ArrowUpRight size={28} />
                    </div>

                    <div>
                        <strong>Nouvelle sortie</strong>
                        <span>Retirer des marchandises</span>
                    </div>

                </button>

                <button
                    type="button"
                    className="mouvement-action blue"
                    onClick={() => ouvrirFormulaire('TRANSFERT')}
                    disabled={chargement}
                >

                    <div className="mouvement-icon mouvement-icon-blue">
                        <ArrowLeftRight size={28} />
                    </div>

                    <div>
                        <strong>Nouveau transfert</strong>
                        <span>Déplacer des marchandises</span>
                    </div>

                </button>

            </div>

            <div className="mouvements-stats">

                <StatCard
                    titre="Total des mouvements"
                    valeur={donneesChargees ? mouvements.length : '—'}
                    description="Opérations enregistrées"
                    icone={History}
                    couleur="purple"
                />

                <StatCard
                    titre="Total des entrées"
                    valeur={
                        donneesChargees
                            ? totalEntrees.toLocaleString('fr-FR')
                            : '—'
                    }
                    description="Unités entrées"
                    icone={ArrowDownLeft}
                    couleur="green"
                />

                <StatCard
                    titre="Total des sorties"
                    valeur={
                        donneesChargees
                            ? totalSorties.toLocaleString('fr-FR')
                            : '—'
                    }
                    description="Unités sorties"
                    icone={ArrowUpRight}
                    couleur="red"
                />

                <StatCard
                    titre="Total des transferts"
                    valeur={
                        donneesChargees
                            ? totalTransferts.toLocaleString('fr-FR')
                            : '—'
                    }
                    description="Unités transférées"
                    icone={ArrowLeftRight}
                    couleur="blue"
                />

            </div>

            {erreur && (

                <div className="mouvement-error" role="alert">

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
                className="mouvements-panel"
                aria-busy={chargement}
            >

                <header className="mouvements-panel-header">

                    <div>
                        <History size={22} />
                        <h2>Historique des mouvements</h2>
                    </div>

                    <span className="mouvements-count">
                        {mouvements.length} mouvement(s)
                    </span>

                </header>

                {donneesChargees && (

                    <div className="mouvements-toolbar">

                        <div className="mouvements-search">

                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Produit, entrepôt, motif..."
                                aria-label="Rechercher un mouvement"
                                value={recherche}
                                onChange={event =>
                                    setRecherche(event.target.value)
                                }
                            />

                        </div>

                        <select
                            value={filtreType}
                            aria-label="Filtrer par type"
                            onChange={event =>
                                setFiltreType(
                                    event.target.value as FiltreMouvement
                                )
                            }
                        >
                            <option value="TOUS">Tous les types</option>
                            <option value="ENTREE">Entrées</option>
                            <option value="SORTIE">Sorties</option>
                            <option value="TRANSFERT">Transferts</option>
                        </select>

                        <div className="mouvements-date-filter">

                            <label htmlFor="date-debut">
                                Du
                            </label>

                            <input
                                id="date-debut"
                                type="date"
                                value={dateDebut}
                                max={dateFin || undefined}
                                onChange={event =>
                                    setDateDebut(event.target.value)
                                }
                            />

                        </div>

                        <div className="mouvements-date-filter">

                            <label htmlFor="date-fin">
                                Au
                            </label>

                            <input
                                id="date-fin"
                                type="date"
                                value={dateFin}
                                min={dateDebut || undefined}
                                onChange={event =>
                                    setDateFin(event.target.value)
                                }
                            />

                        </div>

                        <button
                            type="button"
                            className="mouvement-secondary-button"
                            onClick={reinitialiserFiltres}
                        >
                            <X size={17} />
                            Réinitialiser
                        </button>

                        {datesInvalides && (
                            <span
                                className="mouvement-field-error"
                                role="alert"
                            >
                                La date de fin doit être supérieure
                                ou égale à la date de début.
                            </span>
                        )}

                        <span
                            className="mouvements-result-count"
                            aria-live="polite"
                        >
                            {mouvementsFiltres.length} résultat(s)
                            sur {mouvements.length}
                        </span>

                    </div>

                )}

                {chargement && !donneesChargees && (

                    <div className="mouvements-state" role="status">

                        <LoaderCircle
                            size={40}
                            className="mouvement-spinner"
                        />

                        <h3>Chargement des mouvements</h3>
                        <p>Récupération des données en cours...</p>

                    </div>

                )}

                {!chargement && erreur && !donneesChargees && (

                    <div className="mouvements-state">

                        <CircleAlert size={40} />
                        <h3>Chargement impossible</h3>
                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="mouvement-secondary-button"
                            onClick={actualiser}
                        >
                            Réessayer
                        </button>

                    </div>

                )}

                {donneesChargees && mouvements.length === 0 && (

                    <div className="mouvements-state">

                        <FolderOpen size={44} />
                        <h3>Aucun mouvement enregistré</h3>
                        <p>
                            Effectuez une entrée de stock
                            pour commencer.
                        </p>

                        <button
                            type="button"
                            className="mouvement-primary-button"
                            onClick={() => ouvrirFormulaire('ENTREE')}
                            disabled={chargement}
                        >
                            <ArrowDownLeft size={18} />
                            Nouvelle entrée
                        </button>

                    </div>

                )}

                {donneesChargees &&
                    mouvements.length > 0 &&
                    mouvementsFiltres.length === 0 && (

                        <div className="mouvements-state">

                            <SearchX size={44} />
                            <h3>Aucun résultat trouvé</h3>
                            <p>Modifiez les critères de recherche.</p>

                            <button
                                type="button"
                                className="mouvement-secondary-button"
                                onClick={reinitialiserFiltres}
                            >
                                Réinitialiser les filtres
                            </button>

                        </div>

                    )}

                {donneesChargees &&
                    mouvementsFiltres.length > 0 && (

                        <div className="mouvements-table-container">

                            <table className="mouvements-table">

                                <thead>
                                    <tr>
                                        <th scope="col">ID</th>
                                        <th scope="col">Type</th>
                                        <th scope="col">Produit</th>
                                        <th scope="col">Quantité</th>
                                        <th scope="col">Source</th>
                                        <th scope="col">Destination</th>
                                        <th scope="col">Date</th>
                                        <th scope="col">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {mouvementsFiltres.map(mouvement => {

                                        const Icone = icones[mouvement.type]

                                        const couleur =
                                            couleurs[mouvement.type]

                                        return (

                                            <tr key={mouvement.id}>

                                                <td>
                                                    #{mouvement.id}
                                                </td>

                                                <td>

                                                    <span
                                                        className={
                                                            `mouvement-badge ${couleur}`
                                                        }
                                                    >
                                                        <Icone size={15} />
                                                        {libelles[mouvement.type]}
                                                    </span>

                                                </td>

                                                <td>

                                                    <div className="mouvement-product">

                                                        <Package size={19} />

                                                        <div>
                                                            <strong>
                                                                {mouvement.produitNom ?? '—'}
                                                            </strong>

                                                            <small>
                                                                {mouvement.produitReference ?? '—'}
                                                            </small>
                                                        </div>

                                                    </div>

                                                </td>

                                                <td>

                                                    <strong
                                                        className={
                                                            `mouvement-quantity ${couleur}`
                                                        }
                                                    >
                                                        {mouvement.type === 'ENTREE'
                                                            ? '+'
                                                            : mouvement.type === 'SORTIE'
                                                                ? '−'
                                                                : ''}

                                                        {mouvement.quantite
                                                            .toLocaleString('fr-FR')}
                                                    </strong>

                                                </td>

                                                <td>

                                                    {mouvement.entrepotSource ?? '—'}

                                                    {mouvement.stockSourceId !== null && (
                                                        <small className="mouvement-stock-change">
                                                            {mouvement.quantiteSourceAvant}
                                                            {' → '}
                                                            {mouvement.quantiteSourceApres}
                                                        </small>
                                                    )}

                                                </td>

                                                <td>

                                                    {mouvement.entrepotDestination ?? '—'}

                                                    {mouvement.stockDestinationId !== null && (
                                                        <small className="mouvement-stock-change">
                                                            {mouvement.quantiteDestinationAvant}
                                                            {' → '}
                                                            {mouvement.quantiteDestinationApres}
                                                        </small>
                                                    )}

                                                </td>

                                                <td className="mouvement-date">
                                                    {formaterDate(
                                                        mouvement.dateMouvement
                                                    )}
                                                </td>

                                                <td>

                                                    <button
                                                        type="button"
                                                        className="mouvement-view-button"
                                                        onClick={() =>
                                                            setMouvementSelectionne(mouvement)
                                                        }
                                                        title="Consulter les détails"
                                                        aria-label={
                                                            `Consulter le mouvement ${mouvement.id}`
                                                        }
                                                    >
                                                        <Eye size={18} />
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

            {typeFormulaire && (

                <MouvementForm
                    key={typeFormulaire}
                    typeInitial={typeFormulaire}
                    onFermer={() => setTypeFormulaire(null)}
                    onEnregistrer={enregistrerMouvement}
                />

            )}

            {mouvementSelectionne && (

                <MouvementDetails
                    key={mouvementSelectionne.id}
                    mouvement={mouvementSelectionne}
                    onFermer={() => setMouvementSelectionne(null)}
                />

            )}

        </div>
    )
}

export default Mouvements