import { useEffect, useRef, useState } from 'react'

import {
    Power,
    PowerOff,
    X,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import type {
    Produit
} from '../../types/produit.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'


interface ConfirmationStatutProduitProps {
    produit: Produit
    onAnnuler: () => void
    onConfirmer: () => Promise<void>
}


const ConfirmationStatutProduit = ({
    produit,
    onAnnuler,
    onConfirmer
}: ConfirmationStatutProduitProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const annulerRef =
        useRef<HTMLButtonElement>(null)

    const [traitement, setTraitement] =
        useState(false)

    const [erreur, setErreur] =
        useState<string | null>(null)

    const desactivation = produit.actif


    useEffect(() => {

        const dialog = dialogRef.current

        if (dialog && !dialog.open) {
            dialog.showModal()
            annulerRef.current?.focus()
        }

        return () => {
            if (dialog?.open) {
                dialog.close()
            }
        }

    }, [])


    const confirmer = async (): Promise<void> => {

        if (traitement) {
            return
        }

        setTraitement(true)
        setErreur(null)

        try {

            await onConfirmer()

        } catch (error: unknown) {

            setErreur(
                obtenirMessageErreur(
                    error,
                    'Impossible de modifier le statut du produit.'
                )
            )

        } finally {

            setTraitement(false)
        }
    }


    return (

        <dialog
            ref={dialogRef}
            className="produit-dialog produit-confirm-dialog"
            aria-labelledby="produit-confirm-title"
            aria-describedby="produit-confirm-description"
            onCancel={(event) => {

                event.preventDefault()

                if (!traitement) {
                    onAnnuler()
                }
            }}
        >

            <header className="produit-modal-header">

                <div
                    className={
                        desactivation
                            ? 'produit-modal-icon produit-danger-icon'
                            : 'produit-modal-icon produit-success-icon'
                    }
                >

                    {desactivation
                        ? <PowerOff size={28} />
                        : <Power size={28} />}

                </div>

                <button
                    type="button"
                    className="produit-close-button"
                    onClick={onAnnuler}
                    disabled={traitement}
                    aria-label="Fermer la confirmation"
                >
                    <X size={22} />
                </button>

            </header>


            <div className="produit-modal-body">

                <h2 id="produit-confirm-title">

                    {desactivation
                        ? 'Désactiver le produit ?'
                        : 'Activer le produit ?'}

                </h2>

                <p id="produit-confirm-description">

                    Voulez-vous vraiment{' '}

                    {desactivation
                        ? 'désactiver'
                        : 'activer'}

                    {' '}le produit{' '}

                    <strong>« {produit.nom} »</strong> ?

                </p>

                <div className="produit-warning">

                    {desactivation

                        ? 'Le produit sera désactivé sans supprimer son historique de stock.'

                        : 'Le produit sera de nouveau actif.'}

                </div>

                {erreur && (

                    <div
                        className="produit-error-banner"
                        role="alert"
                    >
                        <CircleAlert size={20} />
                        <span>{erreur}</span>
                    </div>

                )}

            </div>


            <footer className="produit-modal-footer">

                <button
                    ref={annulerRef}
                    type="button"
                    className="produit-secondary-button"
                    onClick={onAnnuler}
                    disabled={traitement}
                >
                    Annuler
                </button>

                <button
                    type="button"
                    className={
                        desactivation
                            ? 'produit-danger-button'
                            : 'produit-success-button'
                    }
                    onClick={() => void confirmer()}
                    disabled={traitement}
                >

                    {traitement ? (

                        <LoaderCircle
                            size={18}
                            className="produit-spinner"
                        />

                    ) : desactivation ? (

                        <PowerOff size={18} />

                    ) : (

                        <Power size={18} />

                    )}

                    {traitement
                        ? 'Traitement...'
                        : desactivation
                            ? 'Désactiver'
                            : 'Activer'}

                </button>

            </footer>

        </dialog>
    )
}

export default ConfirmationStatutProduit