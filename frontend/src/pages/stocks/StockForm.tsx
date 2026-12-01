import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
    Boxes,
    X,
    Save,
    LoaderCircle,
    CircleAlert,
    Info
} from 'lucide-react'

import {
    stockSchema,
    type StockFormData
} from '../../schemas/stock.schema'

import type {
    Stock,
    StockRequest
} from '../../types/stock.types'

import type { Produit } from '../../types/produit.types'
import type { Entrepot } from '../../types/entrepot.types'

import {
    obtenirTousLesProduits
} from '../../services/produitService'

import {
    obtenirTousLesEntrepots
} from '../../services/entrepotService'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

interface StockFormProps {
    stocks: Stock[]
    onFermer: () => void
    onEnregistrer: (donnees: StockRequest) => Promise<void>
}

const StockForm = ({
    stocks,
    onFermer,
    onEnregistrer
}: StockFormProps) => {

    const dialogRef = useRef<HTMLDialogElement>(null)

    const [produits, setProduits] = useState<Produit[]>([])
    const [entrepots, setEntrepots] = useState<Entrepot[]>([])

    const [chargement, setChargement] = useState(true)

    const [erreurChargement, setErreurChargement] =
        useState<string | null>(null)

    const [erreurServeur, setErreurServeur] =
        useState<string | null>(null)

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting }
    } = useForm<StockFormData>({

        resolver: zodResolver(stockSchema),

        defaultValues: {
            produitId: 0,
            entrepotId: 0,
            seuilMinimal: 10
        },

        mode: 'onBlur'
    })

    const produitSelectionne = useWatch({
        control,
        name: 'produitId'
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

    useEffect(() => {

        let ignore = false

        Promise.all([
            obtenirTousLesProduits(),
            obtenirTousLesEntrepots()
        ])
            .then(([listeProduits, listeEntrepots]) => {

                if (!ignore) {
                    setProduits(
                        listeProduits.filter(p => p.actif)
                    )

                    setEntrepots(
                        listeEntrepots.filter(e => e.actif)
                    )
                }
            })
            .catch((error: unknown) => {

                if (!ignore) {
                    setErreurChargement(
                        obtenirMessageErreur(
                            error,
                            'Impossible de charger les produits et les entrepôts.'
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

    }, [])

    const entrepotsDisponibles = entrepots.filter(
        entrepot => !stocks.some(
            stock =>
                stock.produitId === produitSelectionne &&
                stock.entrepotId === entrepot.id
        )
    )

    const soumettre = async (
        donnees: StockFormData
    ): Promise<void> => {

        setErreurServeur(null)

        const existe = stocks.some(
            stock =>
                stock.produitId === donnees.produitId &&
                stock.entrepotId === donnees.entrepotId
        )

        if (existe) {
            setErreurServeur(
                'Un stock existe déjà pour ce produit dans cet entrepôt.'
            )
            return
        }

        try {
            await onEnregistrer(donnees)
        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible de créer le stock.'
                )
            )
        }
    }

    const formulaireIndisponible =
        chargement ||
        !!erreurChargement ||
        produits.length === 0 ||
        entrepots.length === 0

    return (
        <dialog
            ref={dialogRef}
            className="stock-dialog"
            aria-labelledby="stock-form-title"
            onCancel={event => {
                event.preventDefault()
                if (!isSubmitting) onFermer()
            }}
        >

            <header className="stock-modal-header">

                <div className="stock-modal-heading">
                    <div className="stock-modal-icon">
                        <Boxes size={26} />
                    </div>

                    <div>
                        <h2 id="stock-form-title">
                            Créer un stock
                        </h2>
                        <p>
                            Associez un produit à un entrepôt.
                        </p>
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

                    {chargement && (
                        <div className="stocks-state">
                            <LoaderCircle
                                size={32}
                                className="stock-spinner"
                            />
                            <p>Chargement des données...</p>
                        </div>
                    )}

                    {erreurChargement && (
                        <div className="stock-error-banner" role="alert">
                            <CircleAlert size={20} />
                            <span>{erreurChargement}</span>
                        </div>
                    )}

                    {erreurServeur && (
                        <div className="stock-error-banner" role="alert">
                            <CircleAlert size={20} />
                            <span>{erreurServeur}</span>
                        </div>
                    )}

                    {!chargement &&
                        !erreurChargement &&
                        produits.length === 0 && (
                            <div className="stock-warning">
                                Aucun produit actif disponible.
                                Contactez un administrateur.
                            </div>
                        )}

                    {!chargement &&
                        !erreurChargement &&
                        entrepots.length === 0 && (
                            <div className="stock-warning">
                                Aucun entrepôt actif disponible.
                                Contactez un administrateur.
                            </div>
                        )}

                    {!formulaireIndisponible && (
                        <>

                            <div className="stock-form-group">

                                <label htmlFor="stock-produit">
                                    Produit *
                                </label>

                                <select
                                    id="stock-produit"
                                    disabled={isSubmitting}
                                    aria-invalid={!!errors.produitId}
                                    {...register('produitId', {
                                        valueAsNumber: true,
                                        onChange: () => {
                                            setValue('entrepotId', 0)
                                        }
                                    })}
                                >
                                    <option value={0}>
                                        Sélectionner un produit
                                    </option>

                                    {produits.map(produit => (
                                        <option
                                            key={produit.id}
                                            value={produit.id}
                                        >
                                            {produit.reference}
                                            {' — '}
                                            {produit.nom}
                                        </option>
                                    ))}
                                </select>

                                {errors.produitId && (
                                    <span className="stock-field-error">
                                        {errors.produitId.message}
                                    </span>
                                )}

                            </div>

                            <div className="stock-form-group">

                                <label htmlFor="stock-entrepot">
                                    Entrepôt *
                                </label>

                                <select
                                    id="stock-entrepot"
                                    disabled={
                                        isSubmitting ||
                                        !produitSelectionne
                                    }
                                    aria-invalid={!!errors.entrepotId}
                                    {...register('entrepotId', {
                                        valueAsNumber: true
                                    })}
                                >
                                    <option value={0}>
                                        Sélectionner un entrepôt
                                    </option>

                                    {entrepotsDisponibles.map(entrepot => (
                                        <option
                                            key={entrepot.id}
                                            value={entrepot.id}
                                        >
                                            {entrepot.code}
                                            {' — '}
                                            {entrepot.nom}
                                        </option>
                                    ))}
                                </select>

                                {errors.entrepotId && (
                                    <span className="stock-field-error">
                                        {errors.entrepotId.message}
                                    </span>
                                )}

                                {!!produitSelectionne &&
                                    entrepotsDisponibles.length === 0 && (
                                        <span className="stock-field-error">
                                            Ce produit possède déjà un stock
                                            dans tous les entrepôts actifs.
                                        </span>
                                    )}

                            </div>

                            <div className="stock-form-group">

                                <label htmlFor="stock-quantite">
                                    Quantité initiale
                                </label>

                                <input
                                    id="stock-quantite"
                                    type="number"
                                    value={0}
                                    readOnly
                                />

                                <span className="stock-field-help">
                                    La quantité initiale est toujours égale à zéro.
                                </span>

                            </div>

                            <div className="stock-form-group">

                                <label htmlFor="stock-seuil">
                                    Seuil minimal *
                                </label>

                                <input
                                    id="stock-seuil"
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
                                        Une alerte apparaît lorsque la quantité
                                        atteint ce seuil ou devient inférieure.
                                    </span>
                                )}

                            </div>

                            <div className="stock-info-banner">
                                <Info size={20} />
                                <span>
                                    Pour augmenter ou diminuer la quantité,
                                    utilisez les mouvements de stock.
                                </span>
                            </div>

                        </>
                    )}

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
                        disabled={
                            formulaireIndisponible ||
                            isSubmitting ||
                            entrepotsDisponibles.length === 0
                        }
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
                            : 'Créer le stock'}
                    </button>

                </footer>

            </form>

        </dialog>
    )
}

export default StockForm