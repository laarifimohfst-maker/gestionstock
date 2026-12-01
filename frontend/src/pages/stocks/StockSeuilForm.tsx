import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
    Settings2,
    X,
    Save,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import {
    stockSeuilSchema,
    type StockSeuilFormData
} from '../../schemas/stock.schema'

import type {
    Stock,
    StockSeuilRequest
} from '../../types/stock.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

interface StockSeuilFormProps {
    stock: Stock
    onFermer: () => void
    onEnregistrer: (donnees: StockSeuilRequest) => Promise<void>
}

const StockSeuilForm = ({
    stock,
    onFermer,
    onEnregistrer
}: StockSeuilFormProps) => {

    const dialogRef = useRef<HTMLDialogElement>(null)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<StockSeuilFormData>({

        resolver: zodResolver(stockSeuilSchema),

        defaultValues: {
            seuilMinimal: stock.seuilMinimal
        },

        mode: 'onBlur'
    })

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

    const soumettre = async (
        donnees: StockSeuilFormData
    ): Promise<void> => {

        setErreurServeur(null)

        try {
            await onEnregistrer(donnees)
        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible de modifier le seuil minimal.'
                )
            )
        }
    }

    return (

        <dialog
            ref={dialogRef}
            className="stock-dialog"
            aria-labelledby="stock-seuil-title"
            onCancel={event => {
                event.preventDefault()
                if (!isSubmitting) onFermer()
            }}
        >

            <header className="stock-modal-header">

                <div className="stock-modal-heading">

                    <div className="stock-modal-icon">
                        <Settings2 size={26} />
                    </div>

                    <div>
                        <h2 id="stock-seuil-title">
                            Modifier le seuil minimal
                        </h2>
                        <p>Configurez le niveau d’alerte du stock.</p>
                    </div>

                </div>

                <button
                    type="button"
                    className="stock-close-button"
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

                <div className="stock-modal-body">

                    {erreurServeur && (
                        <div className="stock-error-banner" role="alert">
                            <CircleAlert size={20} />
                            <span>{erreurServeur}</span>
                        </div>
                    )}

                    <div className="stock-details">

                        <div>
                            <span>Produit</span>
                            <strong>{stock.produitNom}</strong>
                        </div>

                        <div>
                            <span>Référence</span>
                            <strong>{stock.produitReference}</strong>
                        </div>

                        <div>
                            <span>Entrepôt</span>
                            <strong>{stock.entrepotNom}</strong>
                        </div>

                        <div>
                            <span>Quantité disponible</span>
                            <strong>{stock.quantiteDisponible}</strong>
                        </div>

                        <div>
                            <span>Seuil actuel</span>
                            <strong>{stock.seuilMinimal}</strong>
                        </div>

                    </div>

                    <div className="stock-form-group">

                        <label htmlFor="nouveau-seuil">
                            Nouveau seuil minimal *
                        </label>

                        <input
                            id="nouveau-seuil"
                            type="number"
                            min={0}
                            step={1}
                            max={2147483647}
                            disabled={isSubmitting}
                            aria-invalid={!!errors.seuilMinimal}
                            {...register('seuilMinimal', {
                                valueAsNumber: true
                            })}
                        />

                        {errors.seuilMinimal ? (
                            <span className="stock-field-error">
                                {errors.seuilMinimal.message}
                            </span>
                        ) : (
                            <span className="stock-field-help">
                                La valeur doit être positive ou nulle.
                            </span>
                        )}

                    </div>

                    <div className="stock-warning">
                        Cette modification ne change pas la quantité disponible.
                    </div>

                </div>

                <footer className="stock-modal-footer">

                    <button
                        type="button"
                        className="stock-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >
                        Annuler
                    </button>

                    <button
                        type="submit"
                        className="stock-primary-button"
                        disabled={isSubmitting}
                    >

                        {isSubmitting ? (
                            <LoaderCircle
                                size={18}
                                className="stock-spinner"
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

export default StockSeuilForm