import { useEffect, useState } from 'react'

import {
    Package,
    PackageCheck,
    PackageX,
    RefreshCw,
    Plus,
    Search,
    X,
    Pencil,
    Power,
    PowerOff,
    LoaderCircle,
    CircleAlert,
    CheckCircle,
    FolderOpen,
    SearchX
} from 'lucide-react'

import {
    obtenirTousLesProduits,
    ajouterProduit,
    modifierProduit,
    activerProduit,
    desactiverProduit
} from '../../services/produitService'

import {
    obtenirToutesLesCategories
} from '../../services/categorieService'

import {
    obtenirTousLesFournisseurs
} from '../../services/fournisseurService'

import type {
    Produit,
    ProduitRequest
} from '../../types/produit.types'

import type {
    Categorie
} from '../../types/categorie.types'

import type {
    Fournisseur
} from '../../types/fournisseur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import ProduitForm from './ProduitForm'

import ConfirmationStatutProduit
    from './ConfirmationStatutProduit'

import './Produits.css'


type FiltreStatut =
    'TOUS' | 'ACTIFS' | 'INACTIFS'


const normaliserTexte = (texte: string): string => {

    return texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}


const formateurPrix = new Intl.NumberFormat(
    'fr-MA',
    {
        style: 'currency',
        currency: 'MAD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }
)


const Produits = () => {

    const [produits, setProduits] =
        useState<Produit[]>([])

    const [categories, setCategories] =
        useState<Categorie[]>([])

    const [fournisseurs, setFournisseurs] =
        useState<Fournisseur[]>([])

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

    const [filtreCategorie, setFiltreCategorie] =
        useState('TOUTES')

    const [filtreFournisseur, setFiltreFournisseur] =
        useState('TOUS')

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [produitSelectionne, setProduitSelectionne] =
        useState<Produit | null>(null)

    const [produitStatut, setProduitStatut] =
        useState<Produit | null>(null)


    // CHARGEMENT DES DONNEES

    useEffect(() => {

        let ignore = false

        Promise.all([

            obtenirTousLesProduits(),

            obtenirToutesLesCategories(),

            obtenirTousLesFournisseurs()

        ])

            .then(([
                donneesProduits,
                donneesCategories,
                donneesFournisseurs
            ]) => {

                if (!ignore) {

                    setProduits(donneesProduits)

                    setCategories(donneesCategories)

                    setFournisseurs(donneesFournisseurs)

                    setDonneesChargees(true)
                }
            })

            .catch((error: unknown) => {

                if (!ignore) {

                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de récupérer les données des produits.'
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

    const actualiserProduits = (): void => {

        setChargement(true)

        setErreur(null)

        setActualisation(
            (precedente) => precedente + 1
        )
    }


    // STATISTIQUES

    const totalActifs = produits.filter(
        (produit) => produit.actif
    ).length

    const totalInactifs =
        produits.length - totalActifs


    // RECHERCHE ET FILTRES

    const rechercheNormalisee =
        normaliserTexte(recherche)

    const produitsFiltres = produits.filter(
        (produit) => {

            const correspondRecherche = [

                produit.reference,

                produit.nom,

                produit.description ?? '',

                produit.categorieNom ?? '',

                produit.fournisseurNom ?? ''

            ].some(
                (champ) =>
                    normaliserTexte(champ)
                        .includes(rechercheNormalisee)
            )

            const correspondStatut =

                filtreStatut === 'TOUS' ||

                (filtreStatut === 'ACTIFS' &&
                    produit.actif) ||

                (filtreStatut === 'INACTIFS' &&
                    !produit.actif)

            const correspondCategorie =

                filtreCategorie === 'TOUTES' ||

                String(produit.categorieId) ===
                    filtreCategorie

            const correspondFournisseur =

                filtreFournisseur === 'TOUS' ||

                String(produit.fournisseurId) ===
                    filtreFournisseur

            return (
                correspondRecherche &&
                correspondStatut &&
                correspondCategorie &&
                correspondFournisseur
            )
        }
    )


    const reinitialiserFiltres = (): void => {

        setRecherche('')

        setFiltreStatut('TOUS')

        setFiltreCategorie('TOUTES')

        setFiltreFournisseur('TOUS')
    }


    // AJOUT

    const ouvrirAjout = (): void => {

        setSucces(null)

        setProduitSelectionne(null)

        setFormulaireOuvert(true)
    }


    // MODIFICATION

    const ouvrirModification = (
        produit: Produit
    ): void => {

        setSucces(null)

        setProduitSelectionne(produit)

        setFormulaireOuvert(true)
    }


    const fermerFormulaire = (): void => {

        setFormulaireOuvert(false)

        setProduitSelectionne(null)
    }


    // ENREGISTREMENT

    const enregistrerProduit = async (
        donnees: ProduitRequest
    ): Promise<void> => {

        if (produitSelectionne) {

            const produitModifie =
                await modifierProduit(
                    produitSelectionne.id,
                    donnees
                )

            setProduits((precedents) =>

                precedents.map((produit) =>

                    produit.id === produitModifie.id

                        ? produitModifie

                        : produit
                )
            )

            setSucces(
                `Le produit « ${produitModifie.nom} » ` +
                'a été modifié avec succès.'
            )

        } else {

            const nouveauProduit =
                await ajouterProduit(donnees)

            setProduits((precedents) => [

                ...precedents.filter(
                    (produit) =>
                        produit.id !== nouveauProduit.id
                ),

                nouveauProduit
            ])

            setSucces(
                `Le produit « ${nouveauProduit.nom} » ` +
                'a été ajouté avec succès.'
            )
        }

        fermerFormulaire()

        reinitialiserFiltres()

        actualiserProduits()
    }


    // ACTIVATION ET DESACTIVATION

    const ouvrirConfirmationStatut = (
        produit: Produit
    ): void => {

        setSucces(null)

        setProduitStatut(produit)
    }


    const confirmerStatut = async (): Promise<void> => {

        if (!produitStatut) {
            return
        }

        const produit = produitStatut

        if (produit.actif) {

            await desactiverProduit(produit.id)

        } else {

            await activerProduit(produit.id)
        }

        setProduits((precedents) =>

            precedents.map((element) =>

                element.id === produit.id

                    ? {
                        ...element,
                        actif: !produit.actif
                    }

                    : element
            )
        )

        setSucces(
            `Le produit « ${produit.nom} » a été ` +
            `${produit.actif ? 'désactivé' : 'activé'} ` +
            'avec succès.'
        )

        setProduitStatut(null)

        actualiserProduits()
    }


    return (

        <div className="produits-page">

            {/* EN-TETE */}

            <header className="produits-header">

                <div>
                    <h1>Gestion des produits</h1>

                    <p>
                        Gérez votre catalogue de produits,
                        leurs prix et leurs statuts.
                    </p>
                </div>

                <div className="produits-header-actions">

                    <button
                        type="button"
                        className="produit-secondary-button"
                        onClick={actualiserProduits}
                        disabled={chargement}
                    >

                        <RefreshCw
                            size={18}
                            className={
                                chargement
                                    ? 'produit-spinner'
                                    : ''
                            }
                        />

                        {chargement
                            ? 'Chargement...'
                            : 'Actualiser'}

                    </button>

                    <button
                        type="button"
                        className="produit-primary-button"
                        onClick={ouvrirAjout}
                        disabled={
                            chargement ||
                            !donneesChargees
                        }
                    >
                        <Plus size={20} />
                        Ajouter un produit
                    </button>

                </div>

            </header>


            {/* NOTIFICATION */}

            {succes && (

                <div
                    className="produit-success-banner"
                    role="status"
                >

                    <CheckCircle size={22} />

                    <span>{succes}</span>

                    <button
                        type="button"
                        className="produit-close-button"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}


            {/* STATISTIQUES */}

            <div className="produits-stats">

                <article className="produit-stat-card">

                    <div className="produit-stat-icon">
                        <Package size={26} />
                    </div>

                    <div>
                        <span>Total des produits</span>

                        <strong>
                            {donneesChargees
                                ? produits.length
                                : '—'}
                        </strong>
                    </div>

                </article>

                <article className="produit-stat-card">

                    <div className="produit-stat-icon produit-success-icon">
                        <PackageCheck size={26} />
                    </div>

                    <div>
                        <span>Produits actifs</span>

                        <strong>
                            {donneesChargees
                                ? totalActifs
                                : '—'}
                        </strong>
                    </div>

                </article>

                <article className="produit-stat-card">

                    <div className="produit-stat-icon produit-danger-icon">
                        <PackageX size={26} />
                    </div>

                    <div>
                        <span>Produits inactifs</span>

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
                    className="produit-error-banner"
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
                className="produits-panel"
                aria-busy={chargement}
            >

                <div className="produits-panel-header">

                    <div className="produits-panel-title">
                        <Package size={22} />
                        <h2>Liste des produits</h2>
                    </div>

                    {donneesChargees && (
                        <span className="produits-count">
                            {produits.length} produit(s)
                        </span>
                    )}

                </div>


                {/* FILTRES */}

                {donneesChargees && (

                    <div className="produits-toolbar">

                        <div className="produits-search">

                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Référence, nom, catégorie..."
                                aria-label="Rechercher un produit"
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

                        <select
                            aria-label="Filtrer par catégorie"
                            value={filtreCategorie}
                            onChange={(event) =>
                                setFiltreCategorie(event.target.value)
                            }
                        >

                            <option value="TOUTES">
                                Toutes les catégories
                            </option>

                            {categories.map((categorie) => (

                                <option
                                    key={categorie.id}
                                    value={String(categorie.id)}
                                >
                                    {categorie.nom}
                                </option>

                            ))}

                        </select>

                        <select
                            aria-label="Filtrer par fournisseur"
                            value={filtreFournisseur}
                            onChange={(event) =>
                                setFiltreFournisseur(event.target.value)
                            }
                        >

                            <option value="TOUS">
                                Tous les fournisseurs
                            </option>

                            {fournisseurs.map((fournisseur) => (

                                <option
                                    key={fournisseur.id}
                                    value={String(fournisseur.id)}
                                >
                                    {fournisseur.nom}
                                </option>

                            ))}

                        </select>

                        <button
                            type="button"
                            className="produit-secondary-button"
                            onClick={reinitialiserFiltres}
                        >
                            <X size={17} />
                            Réinitialiser
                        </button>

                        <span
                            className="produits-result-count"
                            aria-live="polite"
                        >
                            {produitsFiltres.length} résultat(s)
                            sur {produits.length}
                        </span>

                    </div>

                )}


                {/* CHARGEMENT */}

                {chargement && !donneesChargees && (

                    <div
                        className="produits-state"
                        role="status"
                    >

                        <LoaderCircle
                            size={40}
                            className="produit-spinner"
                        />

                        <h3>Chargement des produits</h3>

                        <p>
                            Récupération des données en cours...
                        </p>

                    </div>

                )}


                {/* ERREUR INITIALE */}

                {!chargement &&
                    erreur &&
                    !donneesChargees && (

                    <div className="produits-state">

                        <CircleAlert size={40} />

                        <h3>Chargement impossible</h3>

                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="produit-secondary-button"
                            onClick={actualiserProduits}
                        >
                            <RefreshCw size={18} />
                            Réessayer
                        </button>

                    </div>

                )}


                {/* LISTE VIDE */}

                {donneesChargees &&
                    produits.length === 0 && (

                    <div className="produits-state">

                        <FolderOpen size={44} />

                        <h3>Aucun produit disponible</h3>

                        <p>
                            Commencez par ajouter votre premier produit.
                        </p>

                        <button
                            type="button"
                            className="produit-primary-button"
                            onClick={ouvrirAjout}
                            disabled={chargement}
                        >
                            <Plus size={18} />
                            Ajouter un produit
                        </button>

                    </div>

                )}


                {/* AUCUN RESULTAT */}

                {donneesChargees &&
                    produits.length > 0 &&
                    produitsFiltres.length === 0 && (

                    <div className="produits-state">

                        <SearchX size={44} />

                        <h3>Aucun résultat trouvé</h3>

                        <p>
                            Aucun produit ne correspond
                            aux filtres sélectionnés.
                        </p>

                        <button
                            type="button"
                            className="produit-secondary-button"
                            onClick={reinitialiserFiltres}
                        >
                            <X size={18} />
                            Réinitialiser les filtres
                        </button>

                    </div>

                )}


                {/* TABLEAU */}

                {donneesChargees &&
                    produitsFiltres.length > 0 && (

                    <div className="produits-table-container">

                        <table className="produits-table">

                            <thead>

                                <tr>
                                    <th scope="col">Référence</th>
                                    <th scope="col">Produit</th>
                                    <th scope="col">Catégorie</th>
                                    <th scope="col">Fournisseur</th>
                                    <th scope="col">Prix unitaire</th>
                                    <th scope="col">Statut</th>
                                    <th scope="col">Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {produitsFiltres.map((produit) => (

                                    <tr key={produit.id}>

                                        <td>
                                            <span className="produit-reference">
                                                {produit.reference}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="produit-name">

                                                <div className="produit-row-icon">
                                                    <Package size={18} />
                                                </div>

                                                <div>

                                                    <strong>
                                                        {produit.nom}
                                                    </strong>

                                                    {produit.description && (

                                                        <small
                                                            title={produit.description}
                                                        >
                                                            {produit.description}
                                                        </small>

                                                    )}

                                                </div>

                                            </div>

                                        </td>

                                        <td>
                                            {produit.categorieNom || '—'}
                                        </td>

                                        <td>
                                            {produit.fournisseurNom || '—'}
                                        </td>

                                        <td className="produit-price">

                                            {formateurPrix.format(
                                                produit.prixUnitaire
                                            )}

                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    produit.actif

                                                        ? 'produit-badge produit-badge-active'

                                                        : 'produit-badge produit-badge-inactive'
                                                }
                                            >

                                                <span className="produit-status-dot" />

                                                {produit.actif
                                                    ? 'Actif'
                                                    : 'Inactif'}

                                            </span>

                                        </td>

                                        <td>

                                            <div className="produits-row-actions">

                                                <button
                                                    type="button"
                                                    className="produit-edit-button"
                                                    onClick={() =>
                                                        ouvrirModification(produit)
                                                    }
                                                    disabled={chargement}
                                                    title="Modifier"
                                                    aria-label={`Modifier ${produit.nom}`}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className={
                                                        produit.actif

                                                            ? 'produit-disable-button'

                                                            : 'produit-enable-button'
                                                    }
                                                    onClick={() =>
                                                        ouvrirConfirmationStatut(produit)
                                                    }
                                                    disabled={chargement}
                                                    title={
                                                        produit.actif
                                                            ? 'Désactiver'
                                                            : 'Activer'
                                                    }
                                                    aria-label={
                                                        `${produit.actif
                                                            ? 'Désactiver'
                                                            : 'Activer'} ${produit.nom}`
                                                    }
                                                >

                                                    {produit.actif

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

                <ProduitForm
                    key={produitSelectionne?.id ?? 'ajout'}
                    titre={
                        produitSelectionne
                            ? 'Modifier un produit'
                            : 'Ajouter un produit'
                    }
                    categories={categories}
                    fournisseurs={fournisseurs}
                    valeursInitiales={
                        produitSelectionne

                            ? {
                                reference:
                                    produitSelectionne.reference,

                                nom:
                                    produitSelectionne.nom,

                                description:
                                    produitSelectionne.description ?? '',

                                prixUnitaire:
                                    String(produitSelectionne.prixUnitaire),

                                categorieId:
                                    String(produitSelectionne.categorieId ?? ''),

                                fournisseurId:
                                    String(produitSelectionne.fournisseurId ?? '')
                            }

                            : undefined
                    }
                    onFermer={fermerFormulaire}
                    onEnregistrer={enregistrerProduit}
                />

            )}


            {/* CONFIRMATION DU STATUT */}

            {produitStatut && (

                <ConfirmationStatutProduit
                    produit={produitStatut}
                    onAnnuler={() => setProduitStatut(null)}
                    onConfirmer={confirmerStatut}
                />

            )}

        </div>
    )
}

export default Produits