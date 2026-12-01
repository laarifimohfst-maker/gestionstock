import { useEffect, useRef, useState } from 'react'

import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import {
    Truck,
    X,
    Save,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import {
    fournisseurSchema,
    type FournisseurFormData
} from '../../schemas/fournisseur.schema'

import type {
    FournisseurRequest
} from '../../types/fournisseur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'


// ==================================================
// PROPRIETES DU FORMULAIRE
// ==================================================

interface FournisseurFormProps {

    titre: string

    valeursInitiales?: FournisseurFormData

    onFermer: () => void

    onEnregistrer: (
        donnees: FournisseurRequest
    ) => Promise<void>
}


// ==================================================
// COMPOSANT PRINCIPAL
// ==================================================

const FournisseurForm = ({
    titre,
    valeursInitiales,
    onFermer,
    onEnregistrer
}: FournisseurFormProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)


    // ==============================================
    // CONFIGURATION REACT HOOK FORM
    // ==============================================

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm<FournisseurFormData>({

        resolver: zodResolver(fournisseurSchema),

        defaultValues: valeursInitiales ?? {

            nom: '',
            email: '',
            telephone: '',
            adresse: ''
        },

        mode: 'onBlur'
    })


    // ==============================================
    // OUVERTURE DE LA MODALE
    // ==============================================

    useEffect(() => {

        const dialog = dialogRef.current

        if (dialog && !dialog.open) {

            dialog.showModal()
        }

        return () => {

            if (dialog?.open) {

                dialog.close()
            }
        }

    }, [])


    // ==============================================
    // ENREGISTREMENT DU FOURNISSEUR
    // ==============================================

    const soumettre = async (
        donnees: FournisseurFormData
    ): Promise<void> => {

        setErreurServeur(null)

        try {

            await onEnregistrer({

                nom: donnees.nom,

                email: donnees.email || null,

                telephone: donnees.telephone || null,

                adresse: donnees.adresse || null
            })

        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible d’enregistrer le fournisseur.'
                )
            )
        }
    }


    // ==============================================
    // AFFICHAGE DU FORMULAIRE
    // ==============================================

    return (

        <dialog
            ref={dialogRef}
            className="fournisseur-dialog"
            aria-labelledby="fournisseur-form-title"
            onCancel={(event) => {

                event.preventDefault()

                if (!isSubmitting) {

                    onFermer()
                }
            }}
        >

            {/* EN-TETE */}

            <header className="fournisseur-modal-header">

                <div className="fournisseur-modal-heading">

                    <div className="fournisseur-modal-icon">

                        <Truck size={25} />

                    </div>

                    <div>

                        <h2 id="fournisseur-form-title">

                            {titre}

                        </h2>

                        <p>
                            Renseignez les informations
                            du fournisseur.
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="fournisseur-close-button"
                    onClick={onFermer}
                    disabled={isSubmitting}
                    aria-label="Fermer le formulaire"
                >

                    <X size={22} />

                </button>

            </header>


            {/* FORMULAIRE */}

            <form
                onSubmit={handleSubmit(soumettre)}
                noValidate
            >

                <div className="fournisseur-modal-body">

                    {/* ERREUR SERVEUR */}

                    {erreurServeur && (

                        <div
                            className="fournisseur-error-banner"
                            role="alert"
                        >

                            <CircleAlert size={20} />

                            <span>{erreurServeur}</span>

                        </div>

                    )}


                    {/* NOM */}

                    <div className="fournisseur-form-group">

                        <label htmlFor="fournisseur-nom">

                            Nom du fournisseur

                            <span className="fournisseur-required">
                                *
                            </span>

                        </label>

                        <input
                            id="fournisseur-nom"
                            type="text"
                            placeholder="Ex. Atlas Distribution"
                            disabled={isSubmitting}
                            aria-required="true"
                            aria-invalid={!!errors.nom}
                            aria-describedby="fournisseur-nom-error"
                            {...register('nom')}
                        />

                        <span
                            id="fournisseur-nom-error"
                            className={
                                errors.nom
                                    ? 'fournisseur-field-error'
                                    : 'fournisseur-field-help'
                            }
                        >

                            {errors.nom?.message ??
                                'Maximum 150 caractères.'}

                        </span>

                    </div>


                    {/* EMAIL ET TELEPHONE */}

                    <div className="fournisseur-form-grid">

                        {/* EMAIL */}

                        <div className="fournisseur-form-group">

                            <label htmlFor="fournisseur-email">

                                Email

                            </label>

                            <input
                                id="fournisseur-email"
                                type="email"
                                placeholder="contact@exemple.com"
                                disabled={isSubmitting}
                                aria-invalid={!!errors.email}
                                aria-describedby="fournisseur-email-error"
                                {...register('email')}
                            />

                            <span
                                id="fournisseur-email-error"
                                className="fournisseur-field-error"
                            >

                                {errors.email?.message}

                            </span>

                        </div>


                        {/* TELEPHONE */}

                        <div className="fournisseur-form-group">

                            <label htmlFor="fournisseur-telephone">

                                Téléphone

                            </label>

                            <input
                                id="fournisseur-telephone"
                                type="tel"
                                placeholder="+212..."
                                disabled={isSubmitting}
                                aria-invalid={!!errors.telephone}
                                aria-describedby="fournisseur-telephone-error"
                                {...register('telephone')}
                            />

                            <span
                                id="fournisseur-telephone-error"
                                className="fournisseur-field-error"
                            >

                                {errors.telephone?.message}

                            </span>

                        </div>

                    </div>


                    {/* ADRESSE */}

                    <div className="fournisseur-form-group">

                        <label htmlFor="fournisseur-adresse">

                            Adresse

                        </label>

                        <textarea
                            id="fournisseur-adresse"
                            rows={4}
                            placeholder="Adresse du fournisseur..."
                            disabled={isSubmitting}
                            aria-invalid={!!errors.adresse}
                            aria-describedby="fournisseur-adresse-error"
                            {...register('adresse')}
                        />

                        <span
                            id="fournisseur-adresse-error"
                            className={
                                errors.adresse
                                    ? 'fournisseur-field-error'
                                    : 'fournisseur-field-help'
                            }
                        >

                            {errors.adresse?.message ??
                                'Maximum 150 caractères.'}

                        </span>

                    </div>

                </div>


                {/* BOUTONS */}

                <footer className="fournisseur-modal-footer">

                    <button
                        type="button"
                        className="fournisseur-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >

                        Annuler

                    </button>

                    <button
                        type="submit"
                        className="fournisseur-primary-button"
                        disabled={isSubmitting}
                    >

                        {isSubmitting ? (

                            <LoaderCircle
                                size={18}
                                className="fournisseur-spinner"
                            />

                        ) : (

                            <Save size={18} />

                        )}

                        {isSubmitting
                            ? 'Enregistrement...'
                            : 'Enregistrer'}

                    </button>

                </footer>

            </form>

        </dialog>
    )
}

export default FournisseurForm