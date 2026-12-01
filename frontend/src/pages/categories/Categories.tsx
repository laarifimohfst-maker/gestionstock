
import { useEffect, useState } from 'react'

import {
    Layers,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    FolderOpen,
    Search,
    SearchX,
    X,
    ListFilter,
    Plus,
    CheckCircle
} from 'lucide-react'

import {
    obtenirToutesLesCategories,
    ajouterCategorie
} from '../../services/categorieService'

import type {
    Categorie,
    CategorieRequest
} from '../../types/categorie.types'

import CategorieForm from './CategorieForm'

import './Categories.css'


// ==================================================
// MESSAGE D'ERREUR
// ==================================================

const messageErreur =
    'Impossible de récupérer les catégories. ' +
    'Vérifiez votre connexion et réessayez.'


// ==================================================
// NORMALISATION DU TEXTE
// ==================================================

const normaliserTexte = (texte: string): string => {

    return texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}


// ==================================================
// COMPOSANT PRINCIPAL
// ==================================================

const Categories = () => {

    const [categories, setCategories] =
        useState<Categorie[]>([])

    const [chargement, setChargement] =
        useState(true)

    const [erreur, setErreur] =
        useState<string | null>(null)

    const [actualisation, setActualisation] =
        useState(0)

    const [donneesChargees, setDonneesChargees] =
        useState(false)

    const [recherche, setRecherche] =
        useState('')

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [succes, setSucces] =
        useState<string | null>(null)


    // ==============================================
    // RECUPERATION DES CATEGORIES
    // ==============================================

    useEffect(() => {

        let ignore = false

        obtenirToutesLesCategories()

            .then((donnees) => {

                if (!ignore) {

                    setCategories(donnees)

                    setDonneesChargees(true)
                }
            })

            .catch((error) => {

                if (!ignore) {

                    console.error(
                        'Erreur de récupération des catégories :',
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

    }, [actualisation])


    // ==============================================
    // DISPARITION AUTOMATIQUE DU MESSAGE DE SUCCES
    // ==============================================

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


    // ==============================================
    // ACTUALISATION MANUELLE
    // ==============================================

    const actualiserCategories = (): void => {

        setChargement(true)

        setErreur(null)

        setActualisation(
            (precedente) => precedente + 1
        )
    }


    // ==============================================
    // FILTRAGE DES CATEGORIES
    // ==============================================

    const rechercheNormalisee =
        normaliserTexte(recherche)

    const categoriesFiltrees = categories.filter(
        (categorie) => {

            const nom =
                normaliserTexte(categorie.nom)

            const description =
                normaliserTexte(
                    categorie.description ?? ''
                )

            return (
                nom.includes(rechercheNormalisee) ||
                description.includes(rechercheNormalisee)
            )
        }
    )


    // ==============================================
    // REINITIALISATION DE LA RECHERCHE
    // ==============================================

    const effacerRecherche = (): void => {

        setRecherche('')
    }


    // ==============================================
    // OUVERTURE DU FORMULAIRE
    // ==============================================

    const ouvrirFormulaire = (): void => {

        setSucces(null)

        setFormulaireOuvert(true)
    }


    // ==============================================
    // FERMETURE DU FORMULAIRE
    // ==============================================

    const fermerFormulaire = (): void => {

        setFormulaireOuvert(false)
    }


    // ==============================================
    // AJOUT D'UNE CATEGORIE
    // ==============================================

    const enregistrerCategorie = async (
        donnees: CategorieRequest
    ): Promise<void> => {

        const nouvelleCategorie =
            await ajouterCategorie(donnees)

        setFormulaireOuvert(false)

        setRecherche('')

        setSucces(
            `La catégorie « ${nouvelleCategorie.nom} » ` +
            'a été ajoutée avec succès.'
        )

        actualiserCategories()
    }


    // ==============================================
    // AFFICHAGE PRINCIPAL
    // ==============================================

    return (

        <div className="categories-page">

            {/* EN-TETE */}

            <header className="categories-header">

                <div>

                    <h1>Gestion des catégories</h1>

                    <p>
                        Consultez et organisez les
                        catégories de vos produits.
                    </p>

                </div>

                <div className="categories-header-actions">

                    <button
                        type="button"
                        className="categories-refresh-button"
                        onClick={actualiserCategories}
                        disabled={chargement}
                    >

                        <RefreshCw
                            size={18}
                            className={
                                chargement
                                    ? 'categories-spinner'
                                    : ''
                            }
                        />

                        {chargement
                            ? 'Chargement...'
                            : 'Actualiser'}

                    </button>

                    <button
                        type="button"
                        className="categories-add-button"
                        onClick={ouvrirFormulaire}
                        disabled={chargement}
                    >

                        <Plus size={20} />

                        Ajouter une catégorie

                    </button>

                </div>

            </header>


            {/* MESSAGE DE SUCCES */}

            {succes && (

                <div
                    className="categories-success-banner"
                    role="status"
                >

                    <CheckCircle size={22} />

                    <span>{succes}</span>

                    <button
                        type="button"
                        className="categories-dismiss-success"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >

                        <X size={18} />

                    </button>

                </div>

            )}


            {/* CARTES STATISTIQUES */}

            <div className="categories-stats-grid">

                <article className="categories-stat-card">

                    <div className="categories-stat-icon">

                        <Layers size={26} />

                    </div>

                    <div className="categories-stat-content">

                        <span>Total des catégories</span>

                        <strong>

                            {donneesChargees
                                ? categories.length
                                : '—'}

                        </strong>

                    </div>

                </article>

                <article className="categories-stat-card">

                    <div className="categories-stat-icon categories-filter-icon">

                        <ListFilter size={26} />

                    </div>

                    <div className="categories-stat-content">

                        <span>Résultats affichés</span>

                        <strong>

                            {donneesChargees
                                ? categoriesFiltrees.length
                                : '—'}

                        </strong>

                    </div>

                </article>

            </div>


            {/* MESSAGE D'ERREUR */}

            {erreur && (

                <div
                    className="categories-error-banner"
                    role="alert"
                >

                    <CircleAlert size={22} />

                    <div>

                        <strong>
                            Une erreur est survenue
                        </strong>

                        <p>{erreur}</p>

                        {donneesChargees && (

                            <p>
                                Les dernières données
                                disponibles restent affichées.
                            </p>

                        )}

                    </div>

                </div>

            )}


            {/* PANNEAU DES CATEGORIES */}

            <section className="categories-panel">

                <div className="categories-panel-header">

                    <div className="categories-panel-title">

                        <Layers size={22} />

                        <h2>Liste des catégories</h2>

                    </div>

                    {donneesChargees && (

                        <span className="categories-count">

                            {categories.length} catégorie(s)

                        </span>

                    )}

                </div>


                {/* BARRE DE RECHERCHE */}

                {donneesChargees && (

                    <div className="categories-toolbar">

                        <div className="categories-search">

                            <Search
                                size={20}
                                className="categories-search-icon"
                            />

                            <input
                                type="search"
                                aria-label="Rechercher une catégorie"
                                placeholder="Rechercher par nom ou description..."
                                value={recherche}
                                onChange={(event) =>
                                    setRecherche(event.target.value)
                                }
                            />

                            {recherche.length > 0 && (

                                <button
                                    type="button"
                                    className="categories-clear-search"
                                    onClick={effacerRecherche}
                                    aria-label="Effacer la recherche"
                                    title="Effacer la recherche"
                                >

                                    <X size={18} />

                                </button>

                            )}

                        </div>

                        <span
                            className="categories-search-count"
                            aria-live="polite"
                        >

                            {categoriesFiltrees.length}

                            {' résultat(s) sur '}

                            {categories.length}

                        </span>

                    </div>

                )}


                {/* CHARGEMENT INITIAL */}

                {chargement && !donneesChargees && (

                    <div
                        className="categories-state"
                        role="status"
                    >

                        <LoaderCircle
                            size={40}
                            className="categories-spinner"
                        />

                        <h3>Chargement des catégories</h3>

                        <p>
                            Récupération des données en cours...
                        </p>

                    </div>

                )}


                {/* ERREUR INITIALE */}

                {!chargement &&
                    erreur &&
                    !donneesChargees && (

                    <div className="categories-state categories-error">

                        <CircleAlert size={40} />

                        <h3>Chargement impossible</h3>

                        <p>
                            Réessayez de récupérer les catégories.
                        </p>

                        <button
                            type="button"
                            className="categories-refresh-button"
                            onClick={actualiserCategories}
                        >

                            <RefreshCw size={18} />

                            Réessayer

                        </button>

                    </div>

                )}


                {/* BASE DE DONNEES VIDE */}

                {donneesChargees &&
                    categories.length === 0 && (

                    <div className="categories-state">

                        <FolderOpen size={44} />

                        <h3>Aucune catégorie disponible</h3>

                        <p>
                            Commencez par ajouter votre
                            première catégorie.
                        </p>

                        <button
                            type="button"
                            className="categories-add-button"
                            onClick={ouvrirFormulaire}
                            disabled={chargement}
                        >

                            <Plus size={18} />

                            Ajouter une catégorie

                        </button>

                    </div>

                )}


                {/* RECHERCHE SANS RESULTAT */}

                {donneesChargees &&
                    categories.length > 0 &&
                    categoriesFiltrees.length === 0 && (

                    <div className="categories-state">

                        <SearchX size={44} />

                        <h3>Aucun résultat trouvé</h3>

                        <p>

                            Aucune catégorie ne correspond
                            à votre recherche « {recherche} ».

                        </p>

                        <button
                            type="button"
                            className="categories-secondary-button"
                            onClick={effacerRecherche}
                        >

                            <X size={18} />

                            Effacer la recherche

                        </button>

                    </div>

                )}


                {/* TABLEAU DES CATEGORIES */}

                {donneesChargees &&
                    categoriesFiltrees.length > 0 && (

                    <div className="categories-table-container">

                        <table className="categories-table">

                            <thead>

                                <tr>

                                    <th scope="col">ID</th>

                                    <th scope="col">Nom</th>

                                    <th scope="col">Description</th>

                                </tr>

                            </thead>

                            <tbody>

                                {categoriesFiltrees.map(
                                    (categorie) => (

                                        <tr key={categorie.id}>

                                            <td>

                                                <span className="categories-id">

                                                    #{categorie.id}

                                                </span>

                                            </td>

                                            <td>

                                                <div className="categories-name">

                                                    <div className="categories-row-icon">

                                                        <Layers size={18} />

                                                    </div>

                                                    <strong>
                                                        {categorie.nom}
                                                    </strong>

                                                </div>

                                            </td>

                                            <td className="categories-description">

                                                {categorie.description?.trim()
                                                    || '—'}

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            {/* FORMULAIRE D'AJOUT */}

            {formulaireOuvert && (

                <CategorieForm
                    titre="Ajouter une catégorie"
                    onFermer={fermerFormulaire}
                    onEnregistrer={enregistrerCategorie}
                />

            )}

        </div>
    )
}

export default Categories
