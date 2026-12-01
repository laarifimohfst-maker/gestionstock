import { useEffect, useState } from 'react'

import {
    Warehouse,
    CheckCircle,
    CircleX,
    RefreshCw,
    Plus,
    Search,
    X,
    Pencil,
    Power,
    PowerOff,
    LoaderCircle,
    CircleAlert,
    FolderOpen,
    SearchX,
    MapPin
} from 'lucide-react'

import {
    obtenirTousLesEntrepots,
    ajouterEntrepot,
    modifierEntrepot,
    desactiverEntrepot,
    reactiverEntrepot
} from '../../services/entrepotService'

import type {
    Entrepot,
    EntrepotRequest
} from '../../types/entrepot.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import EntrepotForm from './EntrepotForm'

import ConfirmationStatutEntrepot
    from './ConfirmationStatutEntrepot'

import './Entrepots.css'


type FiltreStatut =
    'TOUS' | 'ACTIFS' | 'INACTIFS'


const normaliserTexte = (texte: string): string => {

    return texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}


const Entrepots = () => {

    const [entrepots, setEntrepots] =
        useState<Entrepot[]>([])

    const [chargement, setChargement] =
        useState(true)

    const [donneesChargees, setDonneesChargees] =
        useState(false)

    const [actualisation, setActualisation] =
        useState(0)

    const [erreur, setErreur] =
        useState<string | null>(null)

    const [succes, setSucces] =
        useState<string | null>(null)

    const [recherche, setRecherche] =
        useState('')

    const [filtreStatut, setFiltreStatut] =
        useState<FiltreStatut>('TOUS')

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [entrepotSelectionne, setEntrepotSelectionne] =
        useState<Entrepot | null>(null)

    const [entrepotStatut, setEntrepotStatut] =
        useState<Entrepot | null>(null)


    // CHARGEMENT DES ENTREPOTS

    useEffect(() => {

        let ignore = false

        obtenirTousLesEntrepots()

            .then((donnees) => {

                if (!ignore) {

                    setEntrepots(donnees)

                    setDonneesChargees(true)
                }
            })

            .catch((error: unknown) => {

                if (!ignore) {

                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de récupérer les entrepôts.'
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


    // NOTIFICATIONS

    useEffect(() => {

        if (!succes) {
            return
        }

        const timeout = window.setTimeout(() => {

            setSucces(null)

        }, 5000)

        return () => {

            window.clearTimeout(timeout)
        }

    }, [succes])


    // ACTUALISATION

    const actualiserEntrepots = (): void => {

        setChargement(true)

        setErreur(null)

        setActualisation(
            (precedente) => precedente + 1
        )
    }


    // STATISTIQUES

    const totalActifs = entrepots.filter(
        (entrepot) => entrepot.actif
    ).length

    const totalInactifs =
        entrepots.length - totalActifs


    // RECHERCHE ET FILTRAGE

    const rechercheNormalisee =
        normaliserTexte(recherche)

    const entrepotsFiltres = entrepots.filter(
        (entrepot) => {

            const correspondRecherche = [

                entrepot.code,

                entrepot.nom,

                entrepot.adresse ?? '',

                entrepot.description ?? ''

            ].some(
                (champ) =>
                    normaliserTexte(champ)
                        .includes(rechercheNormalisee)
            )

            const correspondStatut =

                filtreStatut === 'TOUS' ||

                (filtreStatut === 'ACTIFS' &&
                    entrepot.actif) ||

                (filtreStatut === 'INACTIFS' &&
                    !entrepot.actif)

            return (
                correspondRecherche &&
                correspondStatut
            )
        }
    )


    const reinitialiserFiltres = (): void => {

        setRecherche('')

        setFiltreStatut('TOUS')
    }


    // AJOUT

    const ouvrirAjout = (): void => {

        setSucces(null)

        setEntrepotSelectionne(null)

        setFormulaireOuvert(true)
    }


    // MODIFICATION

    const ouvrirModification = (
        entrepot: Entrepot
    ): void => {

        if (!entrepot.actif) {
            return
        }

        setSucces(null)

        setEntrepotSelectionne(entrepot)

        setFormulaireOuvert(true)
    }


    const fermerFormulaire = (): void => {

        setFormulaireOuvert(false)

        setEntrepotSelectionne(null)
    }


    // ENREGISTREMENT

    const enregistrerEntrepot = async (
        donnees: EntrepotRequest
    ): Promise<void> => {

        if (entrepotSelectionne) {

            const entrepotModifie =
                await modifierEntrepot(
                    entrepotSelectionne.id,
                    donnees
                )

            setEntrepots((precedents) =>

                precedents.map((entrepot) =>

                    entrepot.id === entrepotModifie.id

                        ? entrepotModifie

                        : entrepot
                )
            )

            setSucces(
                `L’entrepôt « ${entrepotModifie.nom} » ` +
                'a été modifié avec succès.'
            )

        } else {

            const nouvelEntrepot =
                await ajouterEntrepot(donnees)

            setEntrepots((precedents) => [

                ...precedents.filter(
                    (entrepot) =>
                        entrepot.id !== nouvelEntrepot.id
                ),

                nouvelEntrepot
            ])

            setSucces(
                `L’entrepôt « ${nouvelEntrepot.nom} » ` +
                'a été ajouté avec succès.'
            )
        }

        fermerFormulaire()

        reinitialiserFiltres()

        actualiserEntrepots()
    }


    // ACTIVATION ET DESACTIVATION

    const ouvrirConfirmationStatut = (
        entrepot: Entrepot
    ): void => {

        setSucces(null)

        setEntrepotStatut(entrepot)
    }


    const confirmerStatut = async (): Promise<void> => {

        if (!entrepotStatut) {
            return
        }

        const entrepot = entrepotStatut

        if (entrepot.actif) {

            await desactiverEntrepot(entrepot.id)

        } else {

            await reactiverEntrepot(entrepot.id)
        }

        setEntrepots((precedents) =>

            precedents.map((element) =>

                element.id === entrepot.id

                    ? {
                        ...element,
                        actif: !entrepot.actif
                    }

                    : element
            )
        )

        setSucces(
            `L’entrepôt « ${entrepot.nom} » a été ` +
            `${entrepot.actif ? 'désactivé' : 'réactivé'} ` +
            'avec succès.'
        )

        setEntrepotStatut(null)

        actualiserEntrepots()
    }


    return (

        <div className="entrepots-page">

            {/* EN-TETE */}

            <header className="entrepots-header">

                <div>

                    <h1>Gestion des entrepôts</h1>

                    <p>
                        Gérez les lieux de stockage
                        de votre entreprise.
                    </p>

                </div>

                <div className="entrepots-header-actions">

                    <button
                        type="button"
                        className="entrepot-secondary-button"
                        onClick={actualiserEntrepots}
                        disabled={chargement}
                    >

                        <RefreshCw
                            size={18}
                            className={
                                chargement
                                    ? 'entrepot-spinner'
                                    : ''
                            }
                        />

                        {chargement
                            ? 'Chargement...'
                            : 'Actualiser'}

                    </button>

                    <button
                        type="button"
                        className="entrepot-primary-button"
                        onClick={ouvrirAjout}
                        disabled={
                            chargement ||
                            !donneesChargees
                        }
                    >

                        <Plus size={20} />

                        Ajouter un entrepôt

                    </button>

                </div>

            </header>


            {/* NOTIFICATION DE SUCCES */}

            {succes && (

                <div
                    className="entrepot-success-banner"
                    role="status"
                >

                    <CheckCircle size={22} />

                    <span>{succes}</span>

                    <button
                        type="button"
                        className="entrepot-close-button"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}


            {/* STATISTIQUES */}

            <div className="entrepots-stats">

                <article className="entrepot-stat-card">

                    <div className="entrepot-stat-icon">
                        <Warehouse size={26} />
                    </div>

                    <div>

                        <span>Total des entrepôts</span>

                        <strong>
                            {donneesChargees
                                ? entrepots.length
                                : '—'}
                        </strong>

                    </div>

                </article>

                <article className="entrepot-stat-card">

                    <div className="entrepot-stat-icon entrepot-success-icon">
                        <CheckCircle size={26} />
                    </div>

                    <div>

                        <span>Entrepôts actifs</span>

                        <strong>
                            {donneesChargees
                                ? totalActifs
                                : '—'}
                        </strong>

                    </div>

                </article>

                <article className="entrepot-stat-card">

                    <div className="entrepot-stat-icon entrepot-danger-icon">
                        <CircleX size={26} />
                    </div>

                    <div>

                        <span>Entrepôts inactifs</span>

                        <strong>
                            {donneesChargees
                                ? totalInactifs
                                : '—'}
                        </strong>

                    </div>

                </article>

            </div>


            {/* ERREUR DE CHARGEMENT */}

            {erreur && (

                <div
                    className="entrepot-error-banner"
                    role="alert"
                >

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


            {/* PANNEAU PRINCIPAL */}

            <section
                className="entrepots-panel"
                aria-busy={chargement}
            >

                <div className="entrepots-panel-header">

                    <div className="entrepots-panel-title">

                        <Warehouse size={22} />

                        <h2>Liste des entrepôts</h2>

                    </div>

                    {donneesChargees && (

                        <span className="entrepots-count">
                            {entrepots.length} entrepôt(s)
                        </span>

                    )}

                </div>


                {/* RECHERCHE ET FILTRES */}

                {donneesChargees && (

                    <div className="entrepots-toolbar">

                        <div className="entrepots-search">

                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Rechercher par code, nom ou adresse..."
                                aria-label="Rechercher un entrepôt"
                                value={recherche}
                                onChange={(event) =>
                                    setRecherche(event.target.value)
                                }
                            />

                        </div>

                        <select
                            aria-label="Filtrer par statut"
                            value={filtreStatut}
                            onChange={(event) =>
                                setFiltreStatut(
                                    event.target.value as FiltreStatut
                                )
                            }
                        >

                            <option value="TOUS">
                                Tous les statuts
                            </option>

                            <option value="ACTIFS">
                                Actifs
                            </option>

                            <option value="INACTIFS">
                                Inactifs
                            </option>

                        </select>

                        <button
                            type="button"
                            className="entrepot-secondary-button"
                            onClick={reinitialiserFiltres}
                        >

                            <X size={17} />

                            Réinitialiser

                        </button>

                        <span
                            className="entrepots-result-count"
                            aria-live="polite"
                        >

                            {entrepotsFiltres.length} résultat(s)
                            sur {entrepots.length}

                        </span>

                    </div>

                )}


                {/* CHARGEMENT */}

                {chargement && !donneesChargees && (

                    <div
                        className="entrepots-state"
                        role="status"
                    >

                        <LoaderCircle
                            size={40}
                            className="entrepot-spinner"
                        />

                        <h3>Chargement des entrepôts</h3>

                        <p>
                            Récupération des données en cours...
                        </p>

                    </div>

                )}


                {/* ERREUR INITIALE */}

                {!chargement &&
                    erreur &&
                    !donneesChargees && (

                    <div className="entrepots-state">

                        <CircleAlert size={40} />

                        <h3>Chargement impossible</h3>

                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="entrepot-secondary-button"
                            onClick={actualiserEntrepots}
                        >

                            <RefreshCw size={18} />

                            Réessayer

                        </button>

                    </div>

                )}


                {/* LISTE VIDE */}

                {donneesChargees &&
                    entrepots.length === 0 && (

                    <div className="entrepots-state">

                        <FolderOpen size={44} />

                        <h3>Aucun entrepôt disponible</h3>

                        <p>
                            Commencez par ajouter
                            votre premier entrepôt.
                        </p>

                        <button
                            type="button"
                            className="entrepot-primary-button"
                            onClick={ouvrirAjout}
                            disabled={chargement}
                        >

                            <Plus size={18} />

                            Ajouter un entrepôt

                        </button>

                    </div>

                )}


                {/* AUCUN RESULTAT */}

                {donneesChargees &&
                    entrepots.length > 0 &&
                    entrepotsFiltres.length === 0 && (

                    <div className="entrepots-state">

                        <SearchX size={44} />

                        <h3>Aucun résultat trouvé</h3>

                        <p>
                            Aucun entrepôt ne correspond
                            aux filtres sélectionnés.
                        </p>

                        <button
                            type="button"
                            className="entrepot-secondary-button"
                            onClick={reinitialiserFiltres}
                        >

                            <X size={18} />

                            Réinitialiser les filtres

                        </button>

                    </div>

                )}


                {/* TABLEAU */}

                {donneesChargees &&
                    entrepotsFiltres.length > 0 && (

                    <div className="entrepots-table-container">

                        <table className="entrepots-table">

                            <thead>

                                <tr>

                                    <th scope="col">Code</th>

                                    <th scope="col">Entrepôt</th>

                                    <th scope="col">Adresse</th>

                                    <th scope="col">Statut</th>

                                    <th scope="col">Actions</th>

                                </tr>

                            </thead>

                            <tbody>

                                {entrepotsFiltres.map((entrepot) => (

                                    <tr key={entrepot.id}>

                                        <td>

                                            <span className="entrepot-code">
                                                {entrepot.code}
                                            </span>

                                        </td>

                                        <td>

                                            <div className="entrepot-name">

                                                <div className="entrepot-row-icon">

                                                    <Warehouse size={19} />

                                                </div>

                                                <div>

                                                    <strong>
                                                        {entrepot.nom}
                                                    </strong>

                                                    {entrepot.description && (

                                                        <small
                                                            title={entrepot.description}
                                                        >

                                                            {entrepot.description}

                                                        </small>

                                                    )}

                                                </div>

                                            </div>

                                        </td>

                                        <td>

                                            {entrepot.adresse ? (

                                                <div className="entrepot-address">

                                                    <MapPin size={16} />

                                                    <span>
                                                        {entrepot.adresse}
                                                    </span>

                                                </div>

                                            ) : (

                                                '—'

                                            )}

                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    entrepot.actif

                                                        ? 'entrepot-badge entrepot-badge-active'

                                                        : 'entrepot-badge entrepot-badge-inactive'
                                                }
                                            >

                                                <span className="entrepot-status-dot" />

                                                {entrepot.actif
                                                    ? 'Actif'
                                                    : 'Inactif'}

                                            </span>

                                        </td>

                                        <td>

                                            <div className="entrepots-row-actions">

                                                <button
                                                    type="button"
                                                    className="entrepot-edit-button"
                                                    onClick={() =>
                                                        ouvrirModification(entrepot)
                                                    }
                                                    disabled={
                                                        chargement ||
                                                        !entrepot.actif
                                                    }
                                                    title={
                                                        entrepot.actif
                                                            ? 'Modifier'
                                                            : 'Réactivez cet entrepôt avant de le modifier'
                                                    }
                                                    aria-label={`Modifier ${entrepot.nom}`}
                                                >

                                                    <Pencil size={17} />

                                                </button>

                                                <button
                                                    type="button"
                                                    className={
                                                        entrepot.actif

                                                            ? 'entrepot-disable-button'

                                                            : 'entrepot-enable-button'
                                                    }
                                                    onClick={() =>
                                                        ouvrirConfirmationStatut(entrepot)
                                                    }
                                                    disabled={chargement}
                                                    title={
                                                        entrepot.actif
                                                            ? 'Désactiver'
                                                            : 'Réactiver'
                                                    }
                                                    aria-label={
                                                        `${entrepot.actif
                                                            ? 'Désactiver'
                                                            : 'Réactiver'} ${entrepot.nom}`
                                                    }
                                                >

                                                    {entrepot.actif

                                                        ? <PowerOff size={17} />

                                                        : <Power size={17} />}

                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            {/* FORMULAIRE */}

            {formulaireOuvert && (

                <EntrepotForm
                    key={entrepotSelectionne?.id ?? 'ajout'}
                    titre={
                        entrepotSelectionne
                            ? 'Modifier un entrepôt'
                            : 'Ajouter un entrepôt'
                    }
                    valeursInitiales={
                        entrepotSelectionne

                            ? {
                                code:
                                    entrepotSelectionne.code,

                                nom:
                                    entrepotSelectionne.nom,

                                adresse:
                                    entrepotSelectionne.adresse ?? '',

                                description:
                                    entrepotSelectionne.description ?? ''
                            }

                            : undefined
                    }
                    onFermer={fermerFormulaire}
                    onEnregistrer={enregistrerEntrepot}
                />

            )}


            {/* CONFIRMATION DU STATUT */}

            {entrepotStatut && (

                <ConfirmationStatutEntrepot
                    entrepot={entrepotStatut}
                    onAnnuler={() => setEntrepotStatut(null)}
                    onConfirmer={confirmerStatut}
                />

            )}

        </div>
    )
}

export default Entrepots