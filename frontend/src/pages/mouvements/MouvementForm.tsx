import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    X,
    Save,
    LoaderCircle,
    CircleAlert,
    Info
} from 'lucide-react'

import {
    mouvementSchema,
    type MouvementFormData
} from '../../schemas/mouvement.schema'

import type {
    TypeMouvement,
    MouvementRequest
} from '../../types/mouvement.types'

import type { Stock } from '../../types/stock.types'

import {
    obtenirTousLesStocks
} from '../../services/stockService'

import {
    obtenirTousLesProduits
} from '../../services/produitService'

import {
    obtenirTousLesEntrepots
} from '../../services/entrepotService'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

interface MouvementFormProps {
    typeInitial: TypeMouvement
    onFermer: () => void
    onEnregistrer: (donnees: MouvementRequest) => Promise<void>
}

const types = [
    {
        valeur: 'ENTREE',
        label: 'Entrée',
        icone: ArrowDownLeft,
        couleur: 'green'
    },
    {
        valeur: 'SORTIE',
        label: 'Sortie',
        icone: ArrowUpRight,
        couleur: 'red'
    },
    {
        valeur: 'TRANSFERT',
        label: 'Transfert',
        icone: ArrowLeftRight,
        couleur: 'blue'
    }
] as const

const MAX_QUANTITE = 2147483647

const MouvementForm = ({
    typeInitial,
    onFermer,
    onEnregistrer
}: MouvementFormProps) => {

    const dialogRef = useRef<HTMLDialogElement>(null)

    const [stocks, setStocks] = useState<Stock[]>([])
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
        clearErrors,
        formState: { errors, isSubmitting }
    } = useForm<MouvementFormData>({

        resolver: zodResolver(mouvementSchema),

        defaultValues: {
            type: typeInitial,
            quantite: 1,
            stockSourceId: 0,
            stockDestinationId: 0,
            motif: ''
        },

        mode: 'onBlur'
    })

    const type = useWatch({ control, name: 'type' })

    const quantite = useWatch({
        control,
        name: 'quantite'
    })

    const stockSourceId = useWatch({
        control,
        name: 'stockSourceId'
    })

    const stockDestinationId = useWatch({
        control,
        name: 'stockDestinationId'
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

    useEffect(() => {

        let ignore = false

        Promise.all([
            obtenirTousLesStocks(),
            obtenirTousLesProduits(),
            obtenirTousLesEntrepots()
        ])
            .then(([listeStocks, produits, entrepots]) => {

                if (ignore) return

                const produitsActifs = new Set(
                    produits.filter(p => p.actif).map(p => p.id)
                )

                const entrepotsActifs = new Set(
                    entrepots.filter(e => e.actif).map(e => e.id)
                )

                setStocks(
                    listeStocks.filter(stock =>
                        produitsActifs.has(stock.produitId) &&
                        entrepotsActifs.has(stock.entrepotId)
                    )
                )
            })
            .catch((error: unknown) => {

                if (!ignore) {
                    setErreurChargement(
                        obtenirMessageErreur(
                            error,
                            'Impossible de charger les stocks disponibles.'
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

    }, [])

    const source = stocks.find(
        stock => stock.id === stockSourceId
    )

    const destination = stocks.find(
        stock => stock.id === stockDestinationId
    )

    const sourcesDisponibles = stocks.filter(
        stock => stock.quantiteDisponible > 0
    )

    const destinationsDisponibles = stocks.filter(stock => {

        if (type === 'ENTREE') return true

        if (type !== 'TRANSFERT' || !source) return false

        return (
            stock.id !== source.id &&
            stock.produitId === source.produitId &&
            stock.entrepotId !== source.entrepotId
        )
    })

    const changerType = (nouveauType: TypeMouvement) => {

        setValue('type', nouveauType)
        setValue('stockSourceId', 0)
        setValue('stockDestinationId', 0)

        clearErrors()
        setErreurServeur(null)
    }

    const quantiteValide =
        Number.isInteger(quantite) &&
        quantite > 0 &&
        quantite <= MAX_QUANTITE

    const stockInsuffisant =
        type !== 'ENTREE' &&
        !!source &&
        quantiteValide &&
        quantite > source.quantiteDisponible

    const depassementDestination =
        type !== 'SORTIE' &&
        !!destination &&
        quantiteValide &&
        destination.quantiteDisponible + quantite > MAX_QUANTITE

    const soumettre = async (
        donnees: MouvementFormData
    ): Promise<void> => {

        setErreurServeur(null)

        const stockSource = stocks.find(
            s => s.id === donnees.stockSourceId
        )

        const stockDestination = stocks.find(
            s => s.id === donnees.stockDestinationId
        )

        if (donnees.type !== 'ENTREE') {

            if (!stockSource) {
                setErreurServeur('Le stock source est invalide.')
                return
            }

            if (
                donnees.quantite >
                stockSource.quantiteDisponible
            ) {
                setErreurServeur('La quantité disponible est insuffisante.')
                return
            }
        }

        if (donnees.type !== 'SORTIE') {

            if (!stockDestination) {
                setErreurServeur('Le stock destination est invalide.')
                return
            }

            if (
                stockDestination.quantiteDisponible +
                donnees.quantite > MAX_QUANTITE
            ) {
                setErreurServeur('La capacité numérique du stock serait dépassée.')
                return
            }
        }

        if (donnees.type === 'TRANSFERT') {

            if (
                !stockSource ||
                !stockDestination ||
                stockSource.produitId !== stockDestination.produitId ||
                stockSource.entrepotId === stockDestination.entrepotId
            ) {
                setErreurServeur(
                    'Le transfert doit concerner le même produit dans deux entrepôts différents.'
                )
                return
            }
        }

        try {

            await onEnregistrer({

                type: donnees.type,
                quantite: donnees.quantite,

                stockSourceId:
                    donnees.type === 'ENTREE'
                        ? null
                        : donnees.stockSourceId,

                stockDestinationId:
                    donnees.type === 'SORTIE'
                        ? null
                        : donnees.stockDestinationId,

                motif: donnees.motif || null
            })

        } catch (error: unknown) {

            setErreurServeur(
                obtenirMessageErreur(
                    error,
                    'Impossible d’enregistrer le mouvement.'
                )
            )
        }
    }

    const formulaireIndisponible =
        chargement ||
        !!erreurChargement ||
        stocks.length === 0

    const selectionValide =
        (type === 'ENTREE' || !!source) &&
        (type === 'SORTIE' || !!destination)

    return (

        <dialog
            ref={dialogRef}
            className="mouvement-dialog"
            aria-labelledby="mouvement-form-title"
            onCancel={event => {
                event.preventDefault()
                if (!isSubmitting) onFermer()
            }}
        >

            <header className="mouvement-modal-header">

                <div className="mouvement-modal-heading">

                    <div className="mouvement-icon mouvement-icon-blue">
                        <ArrowLeftRight size={25} />
                    </div>

                    <div>
                        <h2 id="mouvement-form-title">
                            Nouveau mouvement
                        </h2>
                        <p>Enregistrez une opération de stock.</p>
                    </div>

                </div>

                <button
                    type="button"
                    className="mouvement-close"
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

                <div className="mouvement-modal-body">

                    {chargement && (
                        <div className="mouvements-state">
                            <LoaderCircle
                                size={32}
                                className="mouvement-spinner"
                            />
                            <p>Chargement des stocks...</p>
                        </div>
                    )}

                    {(erreurChargement || erreurServeur) && (
                        <div className="mouvement-error" role="alert">
                            <CircleAlert size={20} />
                            <span>
                                {erreurChargement || erreurServeur}
                            </span>
                        </div>
                    )}

                    {!chargement &&
                        !erreurChargement &&
                        stocks.length === 0 && (

                            <div className="mouvement-warning">
                                Aucun stock actif disponible.
                                Créez un stock avant d’effectuer un mouvement.
                            </div>

                        )}

                    {!formulaireIndisponible && (
                        <>

                            <div className="mouvement-field">

                                <label>Type de mouvement *</label>

                                <div className="mouvement-type-selector">

                                    {types.map(item => {

                                        const Icone = item.icone

                                        return (

                                            <button
                                                key={item.valeur}
                                                type="button"
                                                className={
                                                    `mouvement-type-option ${
                                                        type === item.valeur
                                                            ? `selected ${item.couleur}`
                                                            : ''
                                                    }`
                                                }
                                                aria-pressed={type === item.valeur}
                                                disabled={isSubmitting}
                                                onClick={() =>
                                                    changerType(item.valeur)
                                                }
                                            >
                                                <Icone size={24} />
                                                {item.label}
                                            </button>

                                        )
                                    })}

                                </div>

                            </div>

                            {type !== 'ENTREE' && (

                                <div className="mouvement-field">

                                    <label htmlFor="mouvement-source">
                                        Stock source *
                                    </label>

                                    <select
                                        id="mouvement-source"
                                        disabled={isSubmitting}
                                        aria-invalid={!!errors.stockSourceId}
                                        {...register('stockSourceId', {
                                            valueAsNumber: true,
                                            onChange: () => {
                                                setValue('stockDestinationId', 0)
                                                clearErrors('stockDestinationId')
                                            }
                                        })}
                                    >

                                        <option value={0}>
                                            Sélectionner le stock source
                                        </option>

                                        {sourcesDisponibles.map(stock => (
                                            <option
                                                key={stock.id}
                                                value={stock.id}
                                            >
                                                {stock.produitNom}
                                                {' — '}
                                                {stock.entrepotNom}
                                                {' — '}
                                                {stock.quantiteDisponible} unités
                                            </option>
                                        ))}

                                    </select>

                                    {errors.stockSourceId && (
                                        <span className="mouvement-field-error">
                                            {errors.stockSourceId.message}
                                        </span>
                                    )}

                                    {source && (
                                        <span className="mouvement-help">
                                            Quantité disponible :
                                            {' '}
                                            {source.quantiteDisponible}
                                        </span>
                                    )}

                                    {sourcesDisponibles.length === 0 && (
                                        <span className="mouvement-field-error">
                                            Aucun stock ne possède de quantité disponible.
                                        </span>
                                    )}

                                </div>

                            )}

                            {type !== 'SORTIE' && (

                                <div className="mouvement-field">

                                    <label htmlFor="mouvement-destination">
                                        Stock destination *
                                    </label>

                                    <select
                                        id="mouvement-destination"
                                        disabled={
                                            isSubmitting ||
                                            (type === 'TRANSFERT' && !source)
                                        }
                                        aria-invalid={!!errors.stockDestinationId}
                                        {...register('stockDestinationId', {
                                            valueAsNumber: true
                                        })}
                                    >

                                        <option value={0}>
                                            Sélectionner le stock destination
                                        </option>

                                        {destinationsDisponibles.map(stock => (
                                            <option
                                                key={stock.id}
                                                value={stock.id}
                                            >
                                                {stock.produitNom}
                                                {' — '}
                                                {stock.entrepotNom}
                                                {' — '}
                                                {stock.quantiteDisponible} unités
                                            </option>
                                        ))}

                                    </select>

                                    {errors.stockDestinationId && (
                                        <span className="mouvement-field-error">
                                            {errors.stockDestinationId.message}
                                        </span>
                                    )}

                                    {type === 'TRANSFERT' &&
                                        source &&
                                        destinationsDisponibles.length === 0 && (

                                            <span className="mouvement-field-error">
                                                Aucun stock de ce produit
                                                dans un autre entrepôt actif.
                                            </span>

                                        )}

                                </div>

                            )}

                            <div className="mouvement-field">

                                <label htmlFor="mouvement-quantite">
                                    Quantité *
                                </label>

                                <input
                                    id="mouvement-quantite"
                                    type="number"
                                    min={1}
                                    max={MAX_QUANTITE}
                                    step={1}
                                    disabled={isSubmitting}
                                    aria-invalid={
                                        !!errors.quantite ||
                                        stockInsuffisant ||
                                        depassementDestination
                                    }
                                    {...register('quantite', {
                                        valueAsNumber: true
                                    })}
                                />

                                {errors.quantite && (
                                    <span className="mouvement-field-error">
                                        {errors.quantite.message}
                                    </span>
                                )}

                                {stockInsuffisant && (
                                    <span className="mouvement-field-error">
                                        Stock insuffisant.
                                        Maximum disponible :
                                        {' '}
                                        {source?.quantiteDisponible}
                                    </span>
                                )}

                                {depassementDestination && (
                                    <span className="mouvement-field-error">
                                        La quantité maximale serait dépassée.
                                    </span>
                                )}

                            </div>

                            <div className="mouvement-field">

                                <label htmlFor="mouvement-motif">
                                    Motif (facultatif)
                                </label>

                                <textarea
                                    id="mouvement-motif"
                                    rows={3}
                                    maxLength={500}
                                    placeholder="Ex. Réception de marchandises..."
                                    disabled={isSubmitting}
                                    {...register('motif')}
                                />

                                {errors.motif ? (
                                    <span className="mouvement-field-error">
                                        {errors.motif.message}
                                    </span>
                                ) : (
                                    <span className="mouvement-help">
                                        Maximum 500 caractères.
                                    </span>
                                )}

                            </div>

                            {quantiteValide &&
                                selectionValide &&
                                !stockInsuffisant &&
                                !depassementDestination && (

                                    <div className="mouvement-preview">

                                        <h3>Aperçu des quantités</h3>

                                        {type !== 'ENTREE' && source && (

                                            <div className="mouvement-preview-row">

                                                <div>
                                                    <small>Stock source</small>
                                                    <strong>
                                                        {source.entrepotNom}
                                                    </strong>
                                                </div>

                                                <div className="mouvement-preview-value red">
                                                    {source.quantiteDisponible}
                                                    {' → '}
                                                    {source.quantiteDisponible - quantite}
                                                </div>

                                            </div>

                                        )}

                                        {type !== 'SORTIE' && destination && (

                                            <div className="mouvement-preview-row">

                                                <div>
                                                    <small>Stock destination</small>
                                                    <strong>
                                                        {destination.entrepotNom}
                                                    </strong>
                                                </div>

                                                <div className="mouvement-preview-value green">
                                                    {destination.quantiteDisponible}
                                                    {' → '}
                                                    {destination.quantiteDisponible + quantite}
                                                </div>

                                            </div>

                                        )}

                                    </div>

                                )}

                            <div className="mouvement-info">
                                <Info size={20} />
                                <span>
                                    Les quantités seront mises à jour
                                    automatiquement après validation par le serveur.
                                    Le mouvement restera dans l’historique.
                                </span>
                            </div>

                        </>
                    )}

                </div>

                <footer className="mouvement-modal-footer">

                    <button
                        type="button"
                        className="mouvement-secondary-button"
                        onClick={onFermer}
                        disabled={isSubmitting}
                    >
                        Annuler
                    </button>

                    <button
                        type="submit"
                        className="mouvement-primary-button"
                        disabled={
                            formulaireIndisponible ||
                            isSubmitting ||
                            !selectionValide ||
                            !quantiteValide ||
                            stockInsuffisant ||
                            depassementDestination
                        }
                    >

                        {isSubmitting ? (
                            <LoaderCircle
                                size={18}
                                className="mouvement-spinner"
                            />
                        ) : (
                            <Save size={18} />
                        )}

                        {isSubmitting
                            ? 'Enregistrement...'
                            : 'Valider le mouvement'}

                    </button>

                </footer>

            </form>

        </dialog>
    )
}

export default MouvementForm