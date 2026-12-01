import { useEffect, useRef, useState } from 'react'

import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import {
    Warehouse,
    X,
    Save,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import {
    entrepotSchema,
    type EntrepotFormData
} from '../../schemas/entrepot.schema'

import type {
    EntrepotRequest
} from '../../types/entrepot.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'


interface EntrepotFormProps {

    titre: string

    valeursInitiales?: EntrepotFormData

    onFermer: () => void

    onEnregistrer: (
        donnees: EntrepotRequest
    ) => Promise<void>
}


const EntrepotForm = ({
    titre,
    valeursInitiales,
    onFermer,
    onEnregistrer
}: EntrepotFormProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)


    // CONFIGURATION DU FORMULAIRE

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm<EntrepotFormData>({

        resolver: zodResolver(entrepotSchema),

        defaultValues: valeursInitiales ?? {
            code: '',
            nom: '',
            adresse: '',
            description: ''
        },

        mode: 'onBlur'
    })


    // OUVERTURE DE LA MODALE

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


    // ENREGISTREMENT

    const soumettre = async (
        donnees: EntrepotFormData
    ): Promise<void> => {

        setErreurServeur(null)

        try {

            await onEnregistrer({

                code: donnees.code,

                nom: donnees.nom,

                adresse: donnees.adresse || null,

                description: donnees.description || null
            })

        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible d’enregistrer l’entrepôt.'
                )
            )
        }
    }


    return (

        <dialog
            ref={dialogRef}
            className="entrepot-dialog"
            aria-labelledby="entrepot-form-title"
            onCancel={(event) => {

                event.preventDefault()

                if (!isSubmitting) {
                    onFermer()
                }
            }}
        >

            <header className="entrepot-modal-header">

                <div className="entrepot-modal-heading">

                    <div className="entrepot-modal-icon">
                        <Warehouse size={26} />
                    </div>

                    <div>

                        <h2 id="entrepot-form-title">
                            {titre}
                        </h2>

                        <p>
                            Renseignez les informations
                            de l’entrepôt.
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="entrepot-close-button"
                    onClick={onFermer}
                    disabled={isSubmitting}
                    aria-label="Fermer le formulaire"
                >
                    <X size={22} />
                </button>

            </header>


            <form
                onSubmit={handleSubmit(soumettre)}
                noValidate
            >

                <div className="entrepot-modal-body">

                    {erreurServeur && (

                        <div
                            className="entrepot-error-banner"
                            role="alert"
                        >

                            <CircleAlert size={20} />

                            <span>{erreurServeur}</span>

                        </div>

                    )}


                    {/* CODE */}

                    <div className="entrepot-form-group">

                        <label htmlFor="entrepot-code">
                            Code de l’entrepôt *
                        </label>

                        <input
                            id="entrepot-code"
                            type="text"
                            placeholder="Ex. ENT-001"
                            disabled={isSubmitting}
                            aria-required="true"
                            aria-invalid={!!errors.code}
                            aria-describedby="entrepot-code-aide"
                            {...register('code')}
                        />

                        <span
                            id="entrepot-code-aide"
                            className={
                                errors.code
                                    ? 'entrepot-field-error'
                                    : 'entrepot-field-help'
                            }
                        >

                            {errors.code?.message ??
                                'Maximum 30 caractères. Le code doit être unique.'}

                        </span>

                    </div>


                    {/* NOM */}

                    <div className="entrepot-form-group">

                        <label htmlFor="entrepot-nom">
                            Nom de l’entrepôt *
                        </label>

                        <input
                            id="entrepot-nom"
                            type="text"
                            placeholder="Ex. Entrepôt principal"
                            disabled={isSubmitting}
                            aria-required="true"
                            aria-invalid={!!errors.nom}
                            aria-describedby="entrepot-nom-aide"
                            {...register('nom')}
                        />

                        <span
                            id="entrepot-nom-aide"
                            className={
                                errors.nom
                                    ? 'entrepot-field-error'
                                    : 'entrepot-field-help'
                            }
                        >

                            {errors.nom?.message ??
                                'Maximum 150 caractères.'}

                        </span>

                    </div>


                    {/* ADRESSE */}

                    <div className="entrepot-form-group">

                        <label htmlFor="entrepot-adresse">
                            Adresse (facultative)
                        </label>

                        <textarea
                            id="entrepot-adresse"
                            rows={3}
                            placeholder="Adresse de l’entrepôt..."
                            disabled={isSubmitting}
                            aria-invalid={!!errors.adresse}
                            aria-describedby="entrepot-adresse-aide"
                            {...register('adresse')}
                        />

                        <span
                            id="entrepot-adresse-aide"
                            className={
                                errors.adresse
                                    ? 'entrepot-field-error'
                                    : 'entrepot-field-help'
                            }
                        >

                            {errors.adresse?.message ??
                                'Maximum 255 caractères.'}

                        </span>

                    </div>


                    {/* DESCRIPTION */}

                    <div className="entrepot-form-group">

                        <label htmlFor="entrepot-description">
                            Description (facultative)
                        </label>

                        <textarea
                            id="entrepot-description"
                            rows={4}
                            placeholder="Description de l’entrepôt..."
                            disabled={isSubmitting}
                            aria-invalid={!!errors.description}
                            aria-describedby="entrepot-description-aide"
                            {...register('description')}
                        />

                        <span
                            id="entrepot-description-aide"
                            className={
                                errors.description
                                    ? 'entrepot-field-error'
                                    : 'entrepot-field-help'
                            }
                        >

                            {errors.description?.message ??
                                'Maximum 500 caractères.'}

                        </span>

                    </div>

                </div>


                {/* BOUTONS */}

                <footer className="entrepot-modal-footer">

                    <button
                        type="button"
                        className="entrepot-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >
                        Annuler
                    </button>

                    <button
                        type="submit"
                        className="entrepot-primary-button"
                        disabled={isSubmitting}
                    >

                        {isSubmitting ? (

                            <LoaderCircle
                                size={18}
                                className="entrepot-spinner"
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

export default EntrepotForm