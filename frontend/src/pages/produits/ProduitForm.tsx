import { useEffect, useRef, useState } from 'react'

import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import {
    Package,
    X,
    Save,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import {
    produitSchema,
    type ProduitFormData
} from '../../schemas/produit.schema'

import type {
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


interface ProduitFormProps {
    titre: string
    valeursInitiales?: ProduitFormData
    categories: Categorie[]
    fournisseurs: Fournisseur[]
    onFermer: () => void
    onEnregistrer: (
        donnees: ProduitRequest
    ) => Promise<void>
}


const ProduitForm = ({
    titre,
    valeursInitiales,
    categories,
    fournisseurs,
    onFermer,
    onEnregistrer
}: ProduitFormProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm<ProduitFormData>({

        resolver: zodResolver(produitSchema),

        defaultValues: valeursInitiales ?? {
            reference: '',
            nom: '',
            description: '',
            prixUnitaire: '',
            categorieId: '',
            fournisseurId: ''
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
        donnees: ProduitFormData
    ): Promise<void> => {

        setErreurServeur(null)

        try {

            await onEnregistrer({

                reference: donnees.reference,

                nom: donnees.nom,

                description:
                    donnees.description || null,

                prixUnitaire: Number(
                    donnees.prixUnitaire.replace(',', '.')
                ),

                categorieId:
                    Number(donnees.categorieId),

                fournisseurId:
                    Number(donnees.fournisseurId)
            })

        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible d’enregistrer le produit.'
                )
            )
        }
    }


    const referencesDisponibles =
        categories.length > 0 &&
        fournisseurs.length > 0


    return (

        <dialog
            ref={dialogRef}
            className="produit-dialog"
            aria-labelledby="produit-form-title"
            onCancel={(event) => {
                event.preventDefault()

                if (!isSubmitting) {
                    onFermer()
                }
            }}
        >

            <header className="produit-modal-header">

                <div className="produit-modal-heading">

                    <div className="produit-modal-icon">
                        <Package size={26} />
                    </div>

                    <div>
                        <h2 id="produit-form-title">
                            {titre}
                        </h2>

                        <p>
                            Renseignez les informations du produit.
                        </p>
                    </div>

                </div>

                <button
                    type="button"
                    className="produit-close-button"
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

                <div className="produit-modal-body">

                    {erreurServeur && (

                        <div
                            className="produit-error-banner"
                            role="alert"
                        >
                            <CircleAlert size={20} />
                            <span>{erreurServeur}</span>
                        </div>

                    )}

                    {!referencesDisponibles && (

                        <div
                            className="produit-warning"
                            role="alert"
                        >
                            Vous devez créer au moins une
                            catégorie et un fournisseur
                            avant d’enregistrer un produit.
                        </div>

                    )}


                    {/* REFERENCE ET PRIX */}

                    <div className="produit-form-grid">

                        <div className="produit-form-group">

                            <label htmlFor="produit-reference">
                                Référence *
                            </label>

                            <input
                                id="produit-reference"
                                type="text"
                                placeholder="Ex. PRD-001"
                                disabled={isSubmitting}
                                aria-required="true"
                                aria-invalid={!!errors.reference}
                                aria-describedby="produit-reference-error"
                                {...register('reference')}
                            />

                            <span
                                id="produit-reference-error"
                                className="produit-field-error"
                            >
                                {errors.reference?.message}
                            </span>

                        </div>

                        <div className="produit-form-group">

                            <label htmlFor="produit-prix">
                                Prix unitaire (MAD) *
                            </label>

                            <input
                                id="produit-prix"
                                type="text"
                                inputMode="decimal"
                                placeholder="0.00"
                                disabled={isSubmitting}
                                aria-required="true"
                                aria-invalid={!!errors.prixUnitaire}
                                aria-describedby="produit-prix-error"
                                {...register('prixUnitaire')}
                            />

                            <span
                                id="produit-prix-error"
                                className="produit-field-error"
                            >
                                {errors.prixUnitaire?.message}
                            </span>

                        </div>

                    </div>


                    {/* NOM */}

                    <div className="produit-form-group">

                        <label htmlFor="produit-nom">
                            Nom du produit *
                        </label>

                        <input
                            id="produit-nom"
                            type="text"
                            placeholder="Ex. Ordinateur portable"
                            disabled={isSubmitting}
                            aria-required="true"
                            aria-invalid={!!errors.nom}
                            aria-describedby="produit-nom-error"
                            {...register('nom')}
                        />

                        <span
                            id="produit-nom-error"
                            className="produit-field-error"
                        >
                            {errors.nom?.message}
                        </span>

                    </div>


                    {/* CATEGORIE ET FOURNISSEUR */}

                    <div className="produit-form-grid">

                        <div className="produit-form-group">

                            <label htmlFor="produit-categorie">
                                Catégorie *
                            </label>

                            <select
                                id="produit-categorie"
                                disabled={isSubmitting}
                                aria-required="true"
                                aria-invalid={!!errors.categorieId}
                                aria-describedby="produit-categorie-error"
                                {...register('categorieId')}
                            >

                                <option value="">
                                    Sélectionner une catégorie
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

                            <span
                                id="produit-categorie-error"
                                className="produit-field-error"
                            >
                                {errors.categorieId?.message}
                            </span>

                        </div>

                        <div className="produit-form-group">

                            <label htmlFor="produit-fournisseur">
                                Fournisseur *
                            </label>

                            <select
                                id="produit-fournisseur"
                                disabled={isSubmitting}
                                aria-required="true"
                                aria-invalid={!!errors.fournisseurId}
                                aria-describedby="produit-fournisseur-error"
                                {...register('fournisseurId')}
                            >

                                <option value="">
                                    Sélectionner un fournisseur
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

                            <span
                                id="produit-fournisseur-error"
                                className="produit-field-error"
                            >
                                {errors.fournisseurId?.message}
                            </span>

                        </div>

                    </div>


                    {/* DESCRIPTION */}

                    <div className="produit-form-group">

                        <label htmlFor="produit-description">
                            Description (facultative)
                        </label>

                        <textarea
                            id="produit-description"
                            rows={4}
                            placeholder="Description du produit..."
                            disabled={isSubmitting}
                            aria-invalid={!!errors.description}
                            aria-describedby="produit-description-error"
                            {...register('description')}
                        />

                        <span
                            id="produit-description-error"
                            className={
                                errors.description
                                    ? 'produit-field-error'
                                    : 'produit-field-help'
                            }
                        >
                            {errors.description?.message ??
                                'Maximum 1000 caractères.'}
                        </span>

                    </div>

                </div>


                <footer className="produit-modal-footer">

                    <button
                        type="button"
                        className="produit-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >
                        Annuler
                    </button>

                    <button
                        type="submit"
                        className="produit-primary-button"
                        disabled={
                            isSubmitting ||
                            !referencesDisponibles
                        }
                    >

                        {isSubmitting ? (
                            <LoaderCircle
                                size={18}
                                className="produit-spinner"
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

export default ProduitForm