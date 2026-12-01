import { useEffect, useState } from 'react'

import {
    Users,
    UserPlus,
    UserCheck,
    UserX,
    ShieldCheck,
    RefreshCw,
    Search,
    SearchX,
    Mail,
    X,
    LoaderCircle,
    CircleAlert,
    CheckCircle,
    type LucideIcon
} from 'lucide-react'

import { useAuth } from '../../contexts/useAuth'

import {
    obtenirTousLesUtilisateurs,
    creerGestionnaire,
    activerUtilisateur,
    desactiverUtilisateur
} from '../../services/utilisateurService'

import type {
    Utilisateur,
    UtilisateurRequest,
    FiltreRole,
    FiltreStatut
} from '../../types/utilisateur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

import UtilisateurForm from './UtilisateurForm'
import ConfirmationStatut from './ConfirmationStatut'

import './Utilisateurs.css'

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
    <article className="utilisateur-stat-card">
        <div className={`utilisateur-icon ${couleur}`}>
            <Icone size={25} />
        </div>

        <div>
            <span>{titre}</span>
            <strong>{valeur}</strong>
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

    return valeur.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

const obtenirInitiales = (nom: string): string =>
    nom.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(partie => partie.charAt(0).toUpperCase())
        .join('')

const Utilisateurs = () => {
    const { user } = useAuth()

    const [utilisateurs, setUtilisateurs] =
        useState<Utilisateur[]>([])

    const [chargement, setChargement] = useState(true)
    const [donneesChargees, setDonneesChargees] = useState(false)
    const [actualisation, setActualisation] = useState(0)

    const [erreur, setErreur] = useState<string | null>(null)
    const [succes, setSucces] = useState<string | null>(null)

    const [recherche, setRecherche] = useState('')

    const [filtreRole, setFiltreRole] =
        useState<FiltreRole>('TOUS')

    const [filtreStatut, setFiltreStatut] =
        useState<FiltreStatut>('TOUS')

    const [formulaireOuvert, setFormulaireOuvert] =
        useState(false)

    const [utilisateurSelectionne, setUtilisateurSelectionne] =
        useState<Utilisateur | null>(null)

    useEffect(() => {
        let ignore = false

        obtenirTousLesUtilisateurs()
            .then(donnees => {
                if (!ignore) {
                    setUtilisateurs(donnees)
                    setDonneesChargees(true)
                }
            })
            .catch((error: unknown) => {
                if (!ignore) {
                    setErreur(
                        obtenirMessageErreur(
                            error,
                            'Impossible de charger les utilisateurs.'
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
        setActualisation(valeur => valeur + 1)
    }

    const reinitialiserFiltres = (): void => {
        setRecherche('')
        setFiltreRole('TOUS')
        setFiltreStatut('TOUS')
    }

    const enregistrerUtilisateur = async (
        donnees: UtilisateurRequest
    ): Promise<void> => {
        const utilisateur = await creerGestionnaire(donnees)

        setUtilisateurs(precedents => [
            ...precedents.filter(item => item.id !== utilisateur.id),
            utilisateur
        ])

        setFormulaireOuvert(false)
        setSucces('Le gestionnaire a été créé avec succès.')

        reinitialiserFiltres()
        actualiser()
    }

    const confirmerStatut = async (): Promise<void> => {
        if (!utilisateurSelectionne) return

        const utilisateur = utilisateurSelectionne.actif
            ? await desactiverUtilisateur(utilisateurSelectionne.id)
            : await activerUtilisateur(utilisateurSelectionne.id)

        setUtilisateurs(precedents =>
            precedents.map(item =>
                item.id === utilisateur.id ? utilisateur : item
            )
        )

        setSucces(
            utilisateur.actif
                ? 'Le compte a été activé avec succès.'
                : 'Le compte a été désactivé avec succès.'
        )

        setUtilisateurSelectionne(null)
        actualiser()
    }

    const totalActifs = utilisateurs.filter(
        utilisateur => utilisateur.actif
    ).length

    const totalInactifs = utilisateurs.length - totalActifs

    const totalAdmins = utilisateurs.filter(
        utilisateur => utilisateur.role === 'ADMIN'
    ).length

    const totalAdminsActifs = utilisateurs.filter(
        utilisateur =>
            utilisateur.role === 'ADMIN' && utilisateur.actif
    ).length

    const rechercheNormalisee = normaliser(recherche)

    const utilisateursFiltres = utilisateurs
        .filter(utilisateur => {
            const correspondRecherche = [
                utilisateur.nom,
                utilisateur.email,
                utilisateur.role,
                String(utilisateur.id)
            ].some(champ =>
                normaliser(champ).includes(rechercheNormalisee)
            )

            const correspondRole =
                filtreRole === 'TOUS' ||
                utilisateur.role === filtreRole

            const correspondStatut =
                filtreStatut === 'TOUS' ||
                (filtreStatut === 'ACTIF' && utilisateur.actif) ||
                (filtreStatut === 'INACTIF' && !utilisateur.actif)

            return correspondRecherche &&
                correspondRole &&
                correspondStatut
        })
        .sort((a, b) => b.id - a.id)

    return (
        <div className="utilisateurs-page">

            <header className="utilisateurs-header">
                <div>
                    <h1>Gestion des utilisateurs</h1>
                    <p>
                        Gérez les comptes et les accès à l'application.
                    </p>
                </div>

                <div className="utilisateurs-header-actions">
                    <button
                        type="button"
                        className="utilisateur-secondary-button"
                        onClick={actualiser}
                        disabled={chargement}
                    >
                        <RefreshCw
                            size={18}
                            className={chargement ? 'utilisateur-spinner' : ''}
                        />
                        Actualiser
                    </button>

                    <button
                        type="button"
                        className="utilisateur-primary-button"
                        disabled={chargement}
                        onClick={() => {
                            setSucces(null)
                            setFormulaireOuvert(true)
                        }}
                    >
                        <UserPlus size={19} />
                        Nouveau gestionnaire
                    </button>
                </div>
            </header>

            {succes && (
                <div className="utilisateur-success" role="status">
                    <CheckCircle size={21} />
                    <span>{succes}</span>

                    <button
                        type="button"
                        className="utilisateur-close"
                        onClick={() => setSucces(null)}
                        aria-label="Fermer la notification"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            <div className="utilisateurs-stats">
                <StatCard
                    titre="Total utilisateurs"
                    valeur={donneesChargees ? utilisateurs.length : '—'}
                    icone={Users}
                    couleur="blue"
                />

                <StatCard
                    titre="Comptes actifs"
                    valeur={donneesChargees ? totalActifs : '—'}
                    icone={UserCheck}
                    couleur="green"
                />

                <StatCard
                    titre="Comptes inactifs"
                    valeur={donneesChargees ? totalInactifs : '—'}
                    icone={UserX}
                    couleur="red"
                />

                <StatCard
                    titre="Administrateurs"
                    valeur={donneesChargees ? totalAdmins : '—'}
                    icone={ShieldCheck}
                    couleur="purple"
                />
            </div>

            {erreur && (
                <div className="utilisateur-error" role="alert">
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
                className="utilisateurs-panel"
                aria-busy={chargement}
            >
                <header className="utilisateurs-panel-header">
                    <div>
                        <Users size={22} />
                        <h2>Liste des utilisateurs</h2>
                    </div>

                    <span className="utilisateurs-count">
                        {utilisateurs.length} utilisateur(s)
                    </span>
                </header>

                {donneesChargees && (
                    <div className="utilisateurs-toolbar">
                        <div className="utilisateurs-search">
                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Rechercher par nom ou email..."
                                aria-label="Rechercher un utilisateur"
                                value={recherche}
                                onChange={event =>
                                    setRecherche(event.target.value)
                                }
                            />
                        </div>

                        <select
                            value={filtreRole}
                            aria-label="Filtrer par rôle"
                            onChange={event =>
                                setFiltreRole(
                                    event.target.value as FiltreRole
                                )
                            }
                        >
                            <option value="TOUS">Tous les rôles</option>
                            <option value="ADMIN">Administrateur</option>
                            <option value="GESTIONNAIRE">Gestionnaire</option>
                        </select>

                        <select
                            value={filtreStatut}
                            aria-label="Filtrer par statut"
                            onChange={event =>
                                setFiltreStatut(
                                    event.target.value as FiltreStatut
                                )
                            }
                        >
                            <option value="TOUS">Tous les statuts</option>
                            <option value="ACTIF">Actif</option>
                            <option value="INACTIF">Inactif</option>
                        </select>

                        <button
                            type="button"
                            className="utilisateur-secondary-button"
                            onClick={reinitialiserFiltres}
                        >
                            <X size={17} />
                            Réinitialiser
                        </button>

                        <span className="utilisateurs-resultats">
                            {utilisateursFiltres.length} résultat(s)
                            sur {utilisateurs.length}
                        </span>
                    </div>
                )}

                {chargement && !donneesChargees && (
                    <div className="utilisateurs-state" role="status">
                        <LoaderCircle
                            size={40}
                            className="utilisateur-spinner"
                        />
                        <h3>Chargement des utilisateurs</h3>
                        <p>Récupération des données en cours...</p>
                    </div>
                )}

                {!chargement && erreur && !donneesChargees && (
                    <div className="utilisateurs-state">
                        <CircleAlert size={40} />
                        <h3>Chargement impossible</h3>
                        <p>{erreur}</p>

                        <button
                            type="button"
                            className="utilisateur-secondary-button"
                            onClick={actualiser}
                        >
                            Réessayer
                        </button>
                    </div>
                )}

                {donneesChargees && utilisateurs.length === 0 && (
                    <div className="utilisateurs-state">
                        <Users size={44} />
                        <h3>Aucun utilisateur enregistré</h3>

                        <button
                            type="button"
                            className="utilisateur-primary-button"
                            disabled={chargement}
                            onClick={() => setFormulaireOuvert(true)}
                        >
                            <UserPlus size={18} />
                            Nouveau gestionnaire
                        </button>
                    </div>
                )}

                {donneesChargees &&
                    utilisateurs.length > 0 &&
                    utilisateursFiltres.length === 0 && (
                        <div className="utilisateurs-state">
                            <SearchX size={44} />
                            <h3>Aucun résultat trouvé</h3>
                            <p>Modifiez vos critères de recherche.</p>

                            <button
                                type="button"
                                className="utilisateur-secondary-button"
                                onClick={reinitialiserFiltres}
                            >
                                Réinitialiser les filtres
                            </button>
                        </div>
                    )}

                {donneesChargees && utilisateursFiltres.length > 0 && (
                    <div className="utilisateurs-table-container">
                        <table className="utilisateurs-table">
                            <thead>
                                <tr>
                                    <th scope="col">ID</th>
                                    <th scope="col">Utilisateur</th>
                                    <th scope="col">Email</th>
                                    <th scope="col">Rôle</th>
                                    <th scope="col">Statut</th>
                                    <th scope="col">Date de création</th>
                                    <th scope="col">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {utilisateursFiltres.map(utilisateur => {
                                    const compteConnecte =
                                        utilisateur.email.toLowerCase() ===
                                        user?.email.toLowerCase()

                                    const dernierAdminActif =
                                        utilisateur.role === 'ADMIN' &&
                                        utilisateur.actif &&
                                        totalAdminsActifs <= 1

                                    const actionInterdite =
                                        chargement ||
                                        compteConnecte ||
                                        dernierAdminActif

                                    return (
                                        <tr key={utilisateur.id}>
                                            <td>#{utilisateur.id}</td>

                                            <td>
                                                <div className="utilisateur-identite">
                                                    <div className={
                                                        `utilisateur-avatar ${
                                                            utilisateur.role === 'ADMIN'
                                                                ? 'admin'
                                                                : ''
                                                        }`
                                                    }>
                                                        {obtenirInitiales(utilisateur.nom)}
                                                    </div>

                                                    <div>
                                                        <strong>{utilisateur.nom}</strong>

                                                        {compteConnecte && (
                                                            <small>Votre compte</small>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="utilisateur-email">
                                                    <Mail size={16} />
                                                    {utilisateur.email}
                                                </div>
                                            </td>

                                            <td>
                                                <span className={
                                                    `utilisateur-badge ${
                                                        utilisateur.role === 'ADMIN'
                                                            ? 'purple'
                                                            : 'blue'
                                                    }`
                                                }>
                                                    {utilisateur.role === 'ADMIN'
                                                        ? 'Administrateur'
                                                        : 'Gestionnaire'}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={
                                                    `utilisateur-badge ${
                                                        utilisateur.actif
                                                            ? 'green'
                                                            : 'red'
                                                    }`
                                                }>
                                                    <span className="utilisateur-status-dot" />

                                                    {utilisateur.actif
                                                        ? 'Actif'
                                                        : 'Inactif'}
                                                </span>
                                            </td>

                                            <td>
                                                {formaterDate(utilisateur.dateCreation)}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className={
                                                        `utilisateur-action ${
                                                            utilisateur.actif
                                                                ? 'red'
                                                                : 'green'
                                                        }`
                                                    }
                                                    disabled={actionInterdite}
                                                    title={
                                                        compteConnecte
                                                            ? 'Vous ne pouvez pas désactiver votre compte'
                                                            : dernierAdminActif
                                                                ? 'Dernier administrateur actif'
                                                                : utilisateur.actif
                                                                    ? 'Désactiver le compte'
                                                                    : 'Activer le compte'
                                                    }
                                                    aria-label={
                                                        `${utilisateur.actif
                                                            ? 'Désactiver'
                                                            : 'Activer'} ${utilisateur.nom}`
                                                    }
                                                    onClick={() => {
                                                        setSucces(null)
                                                        setUtilisateurSelectionne(utilisateur)
                                                    }}
                                                >
                                                    {utilisateur.actif
                                                        ? <UserX size={18} />
                                                        : <UserCheck size={18} />}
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
                <UtilisateurForm
                    onFermer={() => setFormulaireOuvert(false)}
                    onEnregistrer={enregistrerUtilisateur}
                />
            )}

            {utilisateurSelectionne && (
                <ConfirmationStatut
                    key={utilisateurSelectionne.id}
                    utilisateur={utilisateurSelectionne}
                    onAnnuler={() => setUtilisateurSelectionne(null)}
                    onConfirmer={confirmerStatut}
                />
            )}
        </div>
    )
}

export default Utilisateurs