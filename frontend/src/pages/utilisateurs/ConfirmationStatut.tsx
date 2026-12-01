import { useEffect, useRef, useState } from 'react'

import {
    UserCheck,
    UserX,
    X,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import type {
    Utilisateur
} from '../../types/utilisateur.types'

import {
    obtenirMessageErreur
} from '../../utils/apiError'

interface ConfirmationStatutProps {
    utilisateur: Utilisateur
    onAnnuler: () => void
    onConfirmer: () => Promise<void>
}

const ConfirmationStatut = ({
    utilisateur,
    onAnnuler,
    onConfirmer
}: ConfirmationStatutProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const verrouRef = useRef(false)

    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState<string | null>(null)

    const desactivation = utilisateur.actif

    useEffect(() => {
        const dialog = dialogRef.current

        if (dialog && !dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog?.open) dialog.close()
        }
    }, [])

    const confirmer = async (): Promise<void> => {
        if (verrouRef.current) return

        verrouRef.current = true
        setChargement(true)
        setErreur(null)

        try {
            await onConfirmer()
        } catch (error: unknown) {
            setErreur(
                obtenirMessageErreur(
                    error,
                    'Impossible de modifier le statut du compte.'
                )
            )
        } finally {
            verrouRef.current = false
            setChargement(false)
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="utilisateur-dialog utilisateur-confirmation-dialog"
            aria-labelledby="confirmation-statut-title"
            onCancel={event => {
                event.preventDefault()

                if (!verrouRef.current) {
                    onAnnuler()
                }
            }}
        >
            <header className="utilisateur-modal-header">
                <div className="utilisateur-modal-heading">
                    <div className={
                        `utilisateur-icon ${desactivation ? 'red' : 'green'}`
                    }>
                        {desactivation
                            ? <UserX size={26} />
                            : <UserCheck size={26} />}
                    </div>

                    <h2 id="confirmation-statut-title">
                        {desactivation
                            ? 'Désactiver le compte'
                            : 'Activer le compte'}
                    </h2>
                </div>

                <button
                    type="button"
                    className="utilisateur-close"
                    disabled={chargement}
                    onClick={onAnnuler}
                    aria-label="Fermer"
                >
                    <X size={21} />
                </button>
            </header>

            <div className="utilisateur-modal-body">
                <p>
                    Voulez-vous vraiment
                    {' '}
                    {desactivation ? 'désactiver' : 'activer'}
                    {' '}
                    le compte de
                    {' '}
                    <strong>{utilisateur.nom}</strong> ?
                </p>

                <div className="utilisateur-account-summary">
                    <strong>{utilisateur.nom}</strong>
                    <span>{utilisateur.email}</span>
                    <span>{utilisateur.role}</span>
                </div>

                <div className={
                    desactivation
                        ? 'utilisateur-warning'
                        : 'utilisateur-info'
                }>
                    {desactivation
                        ? "L'utilisateur ne pourra plus accéder à l'application."
                        : "L'utilisateur pourra de nouveau accéder à l'application."}
                </div>

                {erreur && (
                    <div className="utilisateur-error" role="alert">
                        <CircleAlert size={20} />
                        <span>{erreur}</span>
                    </div>
                )}
            </div>

            <footer className="utilisateur-modal-footer">
                <button
                    type="button"
                    className="utilisateur-secondary-button"
                    onClick={onAnnuler}
                    disabled={chargement}
                    autoFocus
                >
                    Annuler
                </button>

                <button
                    type="button"
                    className={
                        desactivation
                            ? 'utilisateur-danger-button'
                            : 'utilisateur-green-button'
                    }
                    onClick={() => void confirmer()}
                    disabled={chargement}
                >
                    {chargement
                        ? <LoaderCircle size={18} className="utilisateur-spinner" />
                        : desactivation
                            ? <UserX size={18} />
                            : <UserCheck size={18} />}

                    {chargement
                        ? 'Traitement...'
                        : desactivation
                            ? 'Désactiver'
                            : 'Activer'}
                </button>
            </footer>
        </dialog>
    )
}

export default ConfirmationStatut