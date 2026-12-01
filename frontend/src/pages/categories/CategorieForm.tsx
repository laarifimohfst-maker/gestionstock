
import { useEffect, useRef, useState } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
    Layers,
    X,
    Save,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import { isAxiosError } from 'axios'

import {
    categorieSchema,
    type CategorieFormData
} from '../../schemas/categorie.schema'

import type {
    CategorieRequest
} from '../../types/categorie.types'

import './CategorieForm.css'


// ==================================================
// PROPRIETES DU FORMULAIRE
// ==================================================

interface CategorieFormProps {

    titre: string

    valeursInitiales?: CategorieFormData

    onFermer: () => void

    onEnregistrer: (
        donnees: CategorieRequest
    ) => Promise<void>
}


// ==================================================
// COMPOSANT FORMULAIRE
// ==================================================

const CategorieForm = ({
    titre,
    valeursInitiales,
    onFermer,
    onEnregistrer
}: CategorieFormProps) => {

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
    } = useForm<CategorieFormData>({

        resolver: zodResolver(categorieSchema),

        defaultValues: valeursInitiales ?? {
            nom: '',
            description: ''
        },

        mode: 'onBlur'
    })


    // ==============================================
    // OUVERTURE DE LA FENETRE MODALE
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
    // SOUMISSION DU FORMULAIRE
    // ==============================================

    const soumettre = async (
        donnees: CategorieFormData
    ): Promise<void> => {

        setErreurServeur(null)

        try {

            await onEnregistrer({

                nom: donnees.nom,

                description:
                    donnees.description || null
            })

        } catch (error: unknown) {

            if (isAxiosError(error)) {

                const message =
                    error.response?.data?.message

                if (
                    typeof message === 'string' &&
                    message.trim()
                ) {

                    setErreurServeur(message)

                    return
                }

                if (error.response?.status === 409) {

                    setErreurServeur(
                        'Une catégorie avec ce nom existe déjà.'
                    )

                    return
                }

                if (error.response?.status === 401) {

                    setErreurServeur(
                        'Votre session a expiré. ' +
                        'Veuillez vous reconnecter.'
                    )

                    return
                }

                if (error.response?.status === 403) {

                    setErreurServeur(
                        'Vous ne disposez pas des autorisations nécessaires.'
                    )

                    return
                }
            }

            setErreurServeur(
                'Impossible d’enregistrer la catégorie. ' +
                'Veuillez réessayer.'
            )
        }
    }


    // ==============================================
    // AFFICHAGE DU FORMULAIRE
    // ==============================================

    return (

        <dialog
            ref={dialogRef}
            className="categorie-form-dialog"
            aria-labelledby="categorie-form-title"
            onCancel={(event) => {

                event.preventDefault()

                if (!isSubmitting) {

                    onFermer()
                }
            }}
        >

            <div className="categorie-form-modal">

                {/* EN-TETE */}

                <header className="categorie-form-header">

                    <div className="categorie-form-heading">

                        <div className="categorie-form-icon">

                            <Layers size={25} />

                        </div>

                        <div>

                            <h2 id="categorie-form-title">
                                {titre}
                            </h2>

                            <p>
                                Renseignez les informations
                                de la catégorie.
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="categorie-form-close"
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

                    <div className="categorie-form-body">

                        {/* ERREUR SERVEUR */}

                        {erreurServeur && (

                            <div
                                className="categorie-form-server-error"
                                role="alert"
                            >

                                <CircleAlert size={20} />

                                <span>
                                    {erreurServeur}
                                </span>

                            </div>

                        )}


                        {/* CHAMP NOM */}

                        <div className="categorie-form-group">

                            <label htmlFor="categorie-nom">

                                Nom de la catégorie

                                <span className="categorie-form-required">
                                    *
                                </span>

                            </label>

                            <input
                                id="categorie-nom"
                                type="text"
                                placeholder="Ex. Informatique"
                                disabled={isSubmitting}
                                aria-required="true"
                                aria-invalid={!!errors.nom}
                                aria-describedby="categorie-nom-aide"
                                className={
                                    errors.nom
                                        ? 'categorie-form-invalid'
                                        : ''
                                }
                                {...register('nom')}
                            />

                            <div id="categorie-nom-aide">

                                {errors.nom ? (

                                    <span
                                        className="categorie-form-field-error"
                                        role="alert"
                                    >

                                        {errors.nom.message}

                                    </span>

                                ) : (

                                    <span className="categorie-form-help">

                                        Maximum 60 caractères.

                                    </span>

                                )}

                            </div>

                        </div>


                        {/* CHAMP DESCRIPTION */}

                        <div className="categorie-form-group">

                            <label htmlFor="categorie-description">

                                Description

                                <span className="categorie-form-optional">
                                    (facultative)
                                </span>

                            </label>

                            <textarea
                                id="categorie-description"
                                rows={5}
                                placeholder="Description de la catégorie..."
                                disabled={isSubmitting}
                                aria-invalid={!!errors.description}
                                aria-describedby="categorie-description-aide"
                                className={
                                    errors.description
                                        ? 'categorie-form-invalid'
                                        : ''
                                }
                                {...register('description')}
                            />

                            <div id="categorie-description-aide">

                                {errors.description ? (

                                    <span
                                        className="categorie-form-field-error"
                                        role="alert"
                                    >

                                        {errors.description.message}

                                    </span>

                                ) : (

                                    <span className="categorie-form-help">

                                        Maximum 500 caractères.

                                    </span>

                                )}

                            </div>

                        </div>

                    </div>


                    {/* BOUTONS */}

                    <footer className="categorie-form-footer">

                        <button
                            type="button"
                            className="categorie-form-cancel"
                            onClick={onFermer}
                            disabled={isSubmitting}
                        >

                            Annuler

                        </button>

                        <button
                            type="submit"
                            className="categorie-form-submit"
                            disabled={isSubmitting}
                        >

                            {isSubmitting ? (

                                <LoaderCircle
                                    size={18}
                                    className="categorie-form-spinner"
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

            </div>

        </dialog>
    )
}

export default CategorieForm
