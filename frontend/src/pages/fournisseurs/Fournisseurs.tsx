import { useEffect, useState } from 'react'

import {
    Truck,
    RefreshCw,
    Plus,
    Search,
    SearchX,
    X,
    Pencil,
    Trash2,
    Mail,
    Phone,
    MapPin,
    LoaderCircle,
    CircleAlert,
    CheckCircle,
    ListFilter,
    FolderOpen
} from 'lucide-react'

import {
    obtenirTousLesFournisseurs,
    ajouterFournisseur,
    modifierFournisseur,
    supprimerFournisseur
} from '../../services/fournisseurService'

import type {
    Fournisseur,
    FournisseurRequest
} from '../../types/fournisseur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import FournisseurForm from './FournisseurForm'

import ConfirmationSuppressionFournisseur
    from './ConfirmationSuppressionFournisseur'

import './Fournisseurs.css'


// NORMALISATION DU TEXTE

const normaliserTexte = (texte: string): string => {

    return texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}


// COMPOSANT PRINCIPAL

const Fournisseurs = () => {

    const [fournisseurs, setFournisseurs] =
        useState<Fournisseur[]>([])

    const [chargement, setChargement] =
        useState(true)

    const [donneesChargees, setDonneesChargees] =
        useState(false)

    const [actualisation, setActualisation] =
        useState(0)

    const [recherche, setRecherche] =
        useState('')

    const [erreur, setErreur] =
        useState<string | null>(null)

    const [succes, setSucces] =
        useState<string | null>(null)

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [fournisseurSelectionne, setFournisseurSelectionne] =
        useState<Fournisseur | null>(null)

    const [fournisseurASupprimer, setFournisseurASupprimer] =
        useState<Fournisseur | null>(null)


    // RECUPERATION DES FOURNISSEURS

    useEffect(() => {

        let ignore = false

        obtenirTousLesFournisseurs()

            .then((donnees) => {

                if (!ignore) {

                    setFournisseurs(donnees)

                    setDonneesChargees(true)
                }
            })

            .catch((error: unknown) => {

                if (!ignore) {

                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de récupérer les fournisseurs.'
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


    // DISPARITION DE LA NOTIFICATION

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

    const actualiserFournisseurs = (): void => {

        setChargement(true)

        setErreur(null)

        setActualisation(
            (precedente) => precedente + 1
        )
    }


    // RECHERCHE

    const rechercheNormalisee =
        normaliserTexte(recherche)

    const fournisseursFiltres = fournisseurs.filter(
        (fournisseur) => {

            const champs = [

                fournisseur.nom,

                fournisseur.email ?? '',

                fournisseur.telephone ?? '',

                fournisseur.adresse ?? ''
            ]

            return champs.some(
                (champ) =>
                    normaliserTexte(champ)
                        .includes(rechercheNormalisee)
            )
        }
    )


    // AJOUT

    const ouvrirAjout = (): void => {

        setSucces(null)

        setFournisseurSelectionne(null)

        setFormulaireOuvert(true)
    }


    // MODIFICATION

    const ouvrirModification = (
        fournisseur: Fournisseur
    ): void => {

        setSucces(null)

        setFournisseurSelectionne(fournisseur)

        setFormulaireOuvert(true)
    }


    // FERMETURE DU FORMULAIRE

    const fermerFormulaire = (): void => {

        setFormulaireOuvert(false)

        setFournisseurSelectionne(null)
    }


    // ENREGISTREMENT

    const enregistrerFournisseur = async (
        donnees: FournisseurRequest
    ): Promise<void> => {

        if (fournisseurSelectionne) {

            const fournisseurModifie =
                await modifierFournisseur(
                    fournisseurSelectionne.id,
                    donnees
                )

            setFournisseurs((precedents) =>

                precedents.map((fournisseur) =>

                    fournisseur.id === fournisseurModifie.id

                        ? fournisseurModifie

                        : fournisseur
                )
            )

            setSucces(
                `Le fournisseur « ${fournisseurModifie.nom} » ` +
                'a été modifié avec succès.'
            )

        } else {

            const nouveauFournisseur =
                await ajouterFournisseur(donnees)

            setFournisseurs((precedents) => [

                ...precedents.filter(
                    (fournisseur) =>
                        fournisseur.id !== nouveauFournisseur.id
                ),

                nouveauFournisseur
            ])

            setSucces(
                `Le fournisseur « ${nouveauFournisseur.nom} » ` +
                'a été ajouté avec succès.'
            )
        }

        fermerFormulaire()

        setRecherche('')

        actualiserFournisseurs()
    }


    // SUPPRESSION

    const ouvrirSuppression = (
        fournisseur: Fournisseur
    ): void => {

        setSucces(null)

        setFournisseurASupprimer(fournisseur)
    }


    const fermerSuppression = (): void => {

        setFournisseurASupprimer(null)
    }


    const confirmerSuppression = async (): Promise<void> => {

        if (!fournisseurASupprimer) {

            return
        }

        const fournisseur = fournisseurASupprimer

        await supprimerFournisseur(fournisseur.id)

        setFournisseurs((precedents) =>

            precedents.filter(
                (element) =>
                    element.id !== fournisseur.id
            )
        )

        setSucces(
            `Le fournisseur « ${fournisseur.nom} » ` +
            'a été supprimé avec succès.'
        )

        fermerSuppression()

        actualiserFournisseurs()
    }


    return (

        <div className="fournisseurs-page">

            {/* EN-TETE */}

            <header className="fournisseurs-header">

                <div>

                    <h1>Gestion des fournisseurs</h1>

                    <p>
                        Gérez vos fournisseurs et leurs
                        coordonnées.
                    </p>

                </div>

                <div className="fournisseurs-header-actions">

                    <button
                        type="button"
                        className="fournisseur-secondary-button"
                        onClick={actualiserFournisseurs}
                        disabled={chargement}
                    >

                        <RefreshCw
                            size={18}
                            className={
                                chargement
                                    ? 'fournisseur-spinner'
                                    : ''
                            }
                        />

                        {chargement
                            ? 'Chargement...'
                            : 'Actualiser'}

                    </button>

                    <button
                        type="button"
                        className="fournisseur-primary-button"
                        onClick={ouvrirAjout}
                        disabled={chargement}
                    >

                        <Plus size={20} />

                        Ajouter un fournisseur

                    </button>

                </div>

            </header>


            {/* NOTIFICATION DE SUCCES */}

            {succes && (

                <div
                    className="fournisseur-success-banner"
                    role="status"
                >

                    <CheckCircle size={22} />

                    <span>{succes}</span>

                    <button
                        type="button"
                        className="fournisseur-close-button"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >

                        <X size={18} />

                    </button>

                </div>

            )}


            {/* STATISTIQUES */}

            <div className="fournisseurs-stats">

                <article className="fournisseur-stat-card">

                    <div className="fournisseur-stat-icon">

                        <Truck size={26} />

                    </div>

                    <div className="fournisseur-stat-content">

                        <span>Total des fournisseurs</span>

                        <strong>

                            {donneesChargees
                                ? fournisseurs.length
                                : '—'}

                        </strong>

                    </div>

                </article>

                <article className="fournisseur-stat-card">

                    <div className="fournisseur-stat-icon fournisseur-stat-filter">

                        <ListFilter size={26} />

                    </div>

                    <div className="fournisseur-stat-content">

                        <span>Résultats affichés</span>

                        <strong>

                            {donneesChargees
                                ? fournisseursFiltres.length
                                : '—'}

                        </strong>

                    </div>

                </article>

            </div>


            {/* ERREUR DE CHARGEMENT */}

            {erreur && (

                <div
                    className="fournisseur-error-banner"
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
                className="fournisseurs-panel"
                aria-busy={chargement}
            >

                <div className="fournisseurs-panel-header">

                    <div className="fournisseurs-panel-title">

                        <Truck size={22} />

                        <h2>Liste des fournisseurs</h2>

                    </div>

                    {donneesChargees && (

                        <span className="fournisseurs-count">

                            {fournisseurs.length} fournisseur(s)

                        </span>

                    )}

                </div>


                {/* RECHERCHE */}

                {donneesChargees && (

                    <div className="fournisseurs-toolbar">

                        <div className="fournisseurs-search">

                            <Search
                                size={20}
                                className="fournisseurs-search-icon"
                            />

                            <input
                                type="search"
                                placeholder="Nom, email, téléphone, adresse..."
                                aria-label="Rechercher un fournisseur"
                                value={recherche}
                                onChange={(event) =>
                                    setRecherche(event.target.value)
                                }
                            />

                            {recherche && (

                                <button
                                    type="button"
                                    className="fournisseurs-clear-search"
                                    onClick={() => setRecherche('')}
                                    aria-label="Effacer la recherche"
                                >

                                    <X size={18} />

                                </button>

                            )}

                        </div>

                        <span
                            className="fournisseurs-search-count"
                            aria-live="polite"
                        >

                            {fournisseursFiltres.length}

                            {' résultat(s) sur '}

                            {fournisseurs.length}

                        </span>

                    </div>

                )}


                {/* CHARGEMENT */}

                {chargement && !donneesChargees && (

                    <div
                        className="fournisseurs-state"
                        role="status"
                    >

                        <LoaderCircle
                            size={40}
                            className="fournisseur-spinner"
                        />

                        <h3>Chargement des fournisseurs</h3>

                        <p>
                            Récupération des données en cours...
                        </p>

                    </div>

                )}


                {/* ERREUR INITIALE */}

                {!chargement &&
                    erreur &&
                    !donneesChargees && (

                    <div className="fournisseurs-state">

                        <CircleAlert size={40} />

                        <h3>Chargement impossible</h3>

                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="fournisseur-secondary-button"
                            onClick={actualiserFournisseurs}
                        >

                            <RefreshCw size={18} />

                            Réessayer

                        </button>

                    </div>

                )}


                {/* LISTE VIDE */}

                {donneesChargees &&
                    fournisseurs.length === 0 && (

                    <div className="fournisseurs-state">

                        <FolderOpen size={44} />

                        <h3>Aucun fournisseur disponible</h3>

                        <p>
                            Commencez par ajouter votre
                            premier fournisseur.
                        </p>

                        <button
                            type="button"
                            className="fournisseur-primary-button"
                            onClick={ouvrirAjout}
                            disabled={chargement}
                        >

                            <Plus size={18} />

                            Ajouter un fournisseur

                        </button>

                    </div>

                )}


                {/* AUCUN RESULTAT */}

                {donneesChargees &&
                    fournisseurs.length > 0 &&
                    fournisseursFiltres.length === 0 && (

                    <div className="fournisseurs-state">

                        <SearchX size={44} />

                        <h3>Aucun résultat trouvé</h3>

                        <p>
                            Aucun fournisseur ne correspond
                            à votre recherche « {recherche} ».
                        </p>

                        <button
                            type="button"
                            className="fournisseur-secondary-button"
                            onClick={() => setRecherche('')}
                        >

                            <X size={18} />

                            Effacer la recherche

                        </button>

                    </div>

                )}


                {/* TABLEAU */}

                {donneesChargees &&
                    fournisseursFiltres.length > 0 && (

                    <div className="fournisseurs-table-container">

                        <table className="fournisseurs-table">

                            <thead>

                                <tr>

                                    <th scope="col">ID</th>

                                    <th scope="col">Fournisseur</th>

                                    <th scope="col">Email</th>

                                    <th scope="col">Téléphone</th>

                                    <th scope="col">Adresse</th>

                                    <th
                                        scope="col"
                                        className="fournisseurs-actions-heading"
                                    >
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {fournisseursFiltres.map(
                                    (fournisseur) => (

                                        <tr key={fournisseur.id}>

                                            <td>

                                                <span className="fournisseur-id">

                                                    #{fournisseur.id}

                                                </span>

                                            </td>

                                            <td>

                                                <div className="fournisseur-name">

                                                    <div className="fournisseur-row-icon">

                                                        <Truck size={18} />

                                                    </div>

                                                    <strong>

                                                        {fournisseur.nom}

                                                    </strong>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="fournisseur-contact">

                                                    <Mail size={16} />

                                                    <span>

                                                        {fournisseur.email || '—'}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="fournisseur-contact">

                                                    <Phone size={16} />

                                                    <span>

                                                        {fournisseur.telephone || '—'}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="fournisseur-contact">

                                                    <MapPin size={16} />

                                                    <span>

                                                        {fournisseur.adresse || '—'}

                                                    </span>

                                                </div>

                                            </td>

                                            <td>

                                                <div className="fournisseurs-row-actions">

                                                    <button
                                                        type="button"
                                                        className="fournisseur-edit-button"
                                                        onClick={() =>
                                                            ouvrirModification(fournisseur)
                                                        }
                                                        disabled={chargement}
                                                        title="Modifier"
                                                        aria-label={
                                                            `Modifier ${fournisseur.nom}`
                                                        }
                                                    >

                                                        <Pencil size={17} />

                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="fournisseur-delete-button"
                                                        onClick={() =>
                                                            ouvrirSuppression(fournisseur)
                                                        }
                                                        disabled={chargement}
                                                        title="Supprimer"
                                                        aria-label={
                                                            `Supprimer ${fournisseur.nom}`
                                                        }
                                                    >

                                                        <Trash2 size={17} />

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            {/* FORMULAIRE */}

            {formulaireOuvert && (

                <FournisseurForm
                    key={fournisseurSelectionne?.id ?? 'ajout'}
                    titre={
                        fournisseurSelectionne
                            ? 'Modifier un fournisseur'
                            : 'Ajouter un fournisseur'
                    }
                    valeursInitiales={
                        fournisseurSelectionne

                            ? {
                                nom: fournisseurSelectionne.nom,
                                email: fournisseurSelectionne.email ?? '',
                                telephone: fournisseurSelectionne.telephone ?? '',
                                adresse: fournisseurSelectionne.adresse ?? ''
                            }

                            : undefined
                    }
                    onFermer={fermerFormulaire}
                    onEnregistrer={enregistrerFournisseur}
                />

            )}


            {/* CONFIRMATION DE SUPPRESSION */}

            {fournisseurASupprimer && (

                <ConfirmationSuppressionFournisseur
                    nomFournisseur={fournisseurASupprimer.nom}
                    onAnnuler={fermerSuppression}
                    onConfirmer={confirmerSuppression}
                />

            )}

        </div>
    )
}

export default Fournisseurs