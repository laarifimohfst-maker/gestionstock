import { useEffect, useRef, useState } from 'react'

import {
    Power,
    PowerOff,
    X,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import type {
    Entrepot
} from '../../types/entrepot.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'


interface ConfirmationStatutEntrepotProps {

    entrepot: Entrepot

    onAnnuler: () => void

    onConfirmer: () => Promise<void>
}


const ConfirmationStatutEntrepot = ({
    entrepot,
    onAnnuler,
    onConfirmer
}: ConfirmationStatutEntrepotProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const annulerRef =
        useRef<HTMLButtonElement>(null)

    const [traitement, setTraitement] =
        useState(false)

    const [erreur, setErreur] =
        useState<string | null>(null)

    const desactivation = entrepot.actif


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
                    'Impossible de modifier le statut de l’entrepôt.'
                )
            )

        } finally {

            setTraitement(false)
        }
    }


    return (

        <dialog
            ref={dialogRef}
            className="entrepot-dialog entrepot-confirm-dialog"
            aria-labelledby="entrepot-confirm-title"
            aria-describedby="entrepot-confirm-description"
            onCancel={(event) => {

                event.preventDefault()

                if (!traitement) {
                    onAnnuler()
                }
            }}
        >

            <header className="entrepot-modal-header">

                <div
                    className={
                        desactivation
                            ? 'entrepot-modal-icon entrepot-danger-icon'
                            : 'entrepot-modal-icon entrepot-success-icon'
                    }
                >

                    {desactivation
                        ? <PowerOff size={28} />
                        : <Power size={28} />}

                </div>

                <button
                    type="button"
                    className="entrepot-close-button"
                    onClick={onAnnuler}
                    disabled={traitement}
                    aria-label="Fermer la confirmation"
                >
                    <X size={22} />
                </button>

            </header>


            <div className="entrepot-modal-body">

                <h2 id="entrepot-confirm-title">

                    {desactivation
                        ? 'Désactiver l’entrepôt ?'
                        : 'Réactiver l’entrepôt ?'}

                </h2>

                <p id="entrepot-confirm-description">

                    Voulez-vous vraiment{' '}

                    {desactivation
                        ? 'désactiver'
                        : 'réactiver'}

                    {' '}l’entrepôt{' '}

                    <strong>« {entrepot.nom} »</strong> ?

                </p>

                <div className="entrepot-warning">

                    {desactivation

                        ? 'Un entrepôt désactivé ne pourra plus être modifié ni utilisé pour de nouvelles opérations de stock nécessitant un entrepôt actif. Son historique sera conservé.'

                        : 'L’entrepôt sera de nouveau actif et pourra être utilisé pour les opérations de stock.'}

                </div>

                {erreur && (

                    <div
                        className="entrepot-error-banner"
                        role="alert"
                    >

                        <CircleAlert size={20} />

                        <span>{erreur}</span>

                    </div>

                )}

            </div>


            <footer className="entrepot-modal-footer">

                <button
                    ref={annulerRef}
                    type="button"
                    className="entrepot-secondary-button"
                    onClick={onAnnuler}
                    disabled={traitement}
                >
                    Annuler
                </button>

                <button
                    type="button"
                    className={
                        desactivation
                            ? 'entrepot-danger-button'
                            : 'entrepot-success-button'
                    }
                    onClick={() => void confirmer()}
                    disabled={traitement}
                >

                    {traitement ? (

                        <LoaderCircle
                            size={18}
                            className="entrepot-spinner"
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
                            : 'Réactiver'}

                </button>

            </footer>

        </dialog>
    )
}

export default ConfirmationStatutEntrepot