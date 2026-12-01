import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
    UserPlus,
    X,
    Save,
    Eye,
    EyeOff,
    LoaderCircle,
    CircleAlert,
    ShieldCheck
} from 'lucide-react'

import {
    utilisateurSchema,
    type UtilisateurFormData
} from '../../schemas/utilisateur.schema'

import type {
    UtilisateurRequest
} from '../../types/utilisateur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

interface UtilisateurFormProps {
    onFermer: () => void
    onEnregistrer: (donnees: UtilisateurRequest) => Promise<void>
}

const UtilisateurForm = ({
    onFermer,
    onEnregistrer
}: UtilisateurFormProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const verrouRef = useRef(false)

    const [afficherMotDePasse, setAfficherMotDePasse] =
        useState(false)

    const [afficherConfirmation, setAfficherConfirmation] =
        useState(false)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<UtilisateurFormData>({
        resolver: zodResolver(utilisateurSchema),
        defaultValues: {
            nom: '',
            email: '',
            motDePasse: '',
            confirmationMotDePasse: ''
        },
        mode: 'onBlur'
    })

    useEffect(() => {
        const dialog = dialogRef.current

        if (dialog && !dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog?.open) dialog.close()
        }
    }, [])

    const soumettre = async (
        donnees: UtilisateurFormData
    ): Promise<void> => {
        if (verrouRef.current) return

        verrouRef.current = true
        setErreurServeur(null)

        try {
            await onEnregistrer({
                nom: donnees.nom,
                email: donnees.email.toLowerCase(),
                motDePasse: donnees.motDePasse
            })
        } catch (error: unknown) {
            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    "Impossible de créer l'utilisateur."
                )
            )
        } finally {
            verrouRef.current = false
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="utilisateur-dialog"
            aria-labelledby="utilisateur-form-title"
            onCancel={event => {
                event.preventDefault()

                if (!isSubmitting && !verrouRef.current) {
                    onFermer()
                }
            }}
        >
            <header className="utilisateur-modal-header">
                <div className="utilisateur-modal-heading">
                    <div className="utilisateur-icon blue">
                        <UserPlus size={25} />
                    </div>

                    <div>
                        <h2 id="utilisateur-form-title">
                            Nouveau gestionnaire
                        </h2>
                        <p>Créer un compte utilisateur.</p>
                    </div>
                </div>

                <button
                    type="button"
                    className="utilisateur-close"
                    onClick={onFermer}
                    disabled={isSubmitting}
                    aria-label="Fermer"
                >
                    <X size={22} />
                </button>
            </header>

            <form
                onSubmit={event => {
                    void handleSubmit(soumettre)(event)
                }}
                noValidate
            >
                <div className="utilisateur-modal-body">

                    {erreurServeur && (
                        <div className="utilisateur-error" role="alert">
                            <CircleAlert size={20} />
                            <span>{erreurServeur}</span>
                        </div>
                    )}

                    <div className="utilisateur-field">
                        <label htmlFor="utilisateur-nom">
                            Nom complet *
                        </label>

                        <input
                            id="utilisateur-nom"
                            type="text"
                            placeholder="Nom et prénom"
                            autoComplete="off"
                            maxLength={100}
                            disabled={isSubmitting}
                            aria-invalid={!!errors.nom}
                            {...register('nom')}
                        />

                        {errors.nom && (
                            <span className="utilisateur-field-error">
                                {errors.nom.message}
                            </span>
                        )}
                    </div>

                    <div className="utilisateur-field">
                        <label htmlFor="utilisateur-email">
                            Adresse email *
                        </label>

                        <input
                            id="utilisateur-email"
                            type="email"
                            placeholder="gestionnaire@exemple.com"
                            autoComplete="off"
                            maxLength={150}
                            disabled={isSubmitting}
                            aria-invalid={!!errors.email}
                            {...register('email')}
                        />

                        {errors.email && (
                            <span className="utilisateur-field-error">
                                {errors.email.message}
                            </span>
                        )}
                    </div>

                    <div className="utilisateur-field">
                        <label htmlFor="utilisateur-role">
                            Rôle
                        </label>

                        <input
                            id="utilisateur-role"
                            value="GESTIONNAIRE"
                            readOnly
                        />

                        <span className="utilisateur-help">
                            Le rôle est attribué automatiquement par le serveur.
                        </span>
                    </div>

                    <div className="utilisateur-field">
                        <label htmlFor="utilisateur-password">
                            Mot de passe *
                        </label>

                        <div className="utilisateur-password">
                            <input
                                id="utilisateur-password"
                                type={afficherMotDePasse ? 'text' : 'password'}
                                placeholder="Saisir un mot de passe"
                                autoComplete="new-password"
                                disabled={isSubmitting}
                                aria-invalid={!!errors.motDePasse}
                                {...register('motDePasse')}
                            />

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() =>
                                    setAfficherMotDePasse(valeur => !valeur)
                                }
                                aria-label={
                                    afficherMotDePasse
                                        ? 'Masquer le mot de passe'
                                        : 'Afficher le mot de passe'
                                }
                            >
                                {afficherMotDePasse
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>

                        {errors.motDePasse ? (
                            <span className="utilisateur-field-error">
                                {errors.motDePasse.message}
                            </span>
                        ) : (
                            <span className="utilisateur-help">
                                Minimum 8 caractères. Utilisez un mot de passe unique.
                            </span>
                        )}
                    </div>

                    <div className="utilisateur-field">
                        <label htmlFor="utilisateur-confirmation">
                            Confirmer le mot de passe *
                        </label>

                        <div className="utilisateur-password">
                            <input
                                id="utilisateur-confirmation"
                                type={afficherConfirmation ? 'text' : 'password'}
                                placeholder="Confirmer le mot de passe"
                                autoComplete="new-password"
                                disabled={isSubmitting}
                                aria-invalid={!!errors.confirmationMotDePasse}
                                {...register('confirmationMotDePasse')}
                            />

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() =>
                                    setAfficherConfirmation(valeur => !valeur)
                                }
                                aria-label={
                                    afficherConfirmation
                                        ? 'Masquer la confirmation'
                                        : 'Afficher la confirmation'
                                }
                            >
                                {afficherConfirmation
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>

                        {errors.confirmationMotDePasse && (
                            <span className="utilisateur-field-error">
                                {errors.confirmationMotDePasse.message}
                            </span>
                        )}
                    </div>

                    <div className="utilisateur-info">
                        <ShieldCheck size={22} />
                        <span>
                            Le compte sera actif dès sa création.
                            Le mot de passe sera haché par le backend.
                        </span>
                    </div>
                </div>

                <footer className="utilisateur-modal-footer">
                    <button
                        type="button"
                        className="utilisateur-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >
                        Annuler
                    </button>

                    <button
                        type="submit"
                        className="utilisateur-primary-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting
                            ? <LoaderCircle size={18} className="utilisateur-spinner" />
                            : <Save size={18} />}

                        {isSubmitting
                            ? 'Création en cours...'
                            : 'Créer le gestionnaire'}
                    </button>
                </footer>
            </form>
        </dialog>
    )
}

export default UtilisateurForm