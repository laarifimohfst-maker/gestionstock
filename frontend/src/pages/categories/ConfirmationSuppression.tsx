
import { useEffect, useRef, useState } from 'react'

import {
    TriangleAlert,
    Trash2,
    X,
    LoaderCircle,
    CircleAlert
} from 'lucide-react'

import { isAxiosError } from 'axios'

import './ConfirmationSuppression.css'


// ==================================================
// PROPRIETES
// ==================================================

interface ConfirmationSuppressionProps {

    nomCategorie: string

    onAnnuler: () => void

    onConfirmer: () => Promise<void>
}


// ==================================================
// COMPOSANT
// ==================================================

const ConfirmationSuppression = ({
    nomCategorie,
    onAnnuler,
    onConfirmer
}: ConfirmationSuppressionProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const annulerRef =
        useRef<HTMLButtonElement>(null)

    const verrouRef =
        useRef(false)

    const [suppression, setSuppression] =
        useState(false)

    const [erreur, setErreur] =
        useState<string | null>(null)


    // ==============================================
    // OUVERTURE DE LA FENETRE
    // ==============================================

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


    // ==============================================
    // CONFIRMATION DE LA SUPPRESSION
    // ==============================================

    const supprimer = async (): Promise<void> => {

        if (verrouRef.current) {
            return
        }

        verrouRef.current = true

        setSuppression(true)
        setErreur(null)

        try {

            await onConfirmer()

        } catch (error: unknown) {

            console.error(
                'Erreur de suppression de la catégorie :',
                error
            )

            let message =
                'Impossible de supprimer la catégorie. ' +
                'Veuillez réessayer.'

            if (isAxiosError(error)) {

                const statut = error.response?.status

                const messageServeur =
                    error.response?.data?.message

                if (statut === 401) {

                    message =
                        'Votre session a expiré. ' +
                        'Veuillez vous reconnecter.'

                } else if (statut === 403) {

                    message =
                        'Vous ne disposez pas des autorisations nécessaires.'

                } else if (statut === 404) {

                    message =
                        'Cette catégorie n’existe plus. ' +
                        'Actualisez la liste des catégories.'

                } else if (
                    typeof messageServeur === 'string' &&
                    messageServeur.trim() &&
                    statut !== undefined &&
                    statut < 500
                ) {

                    message = messageServeur

                } else if (statut === 409) {

                    message =
                        'Cette catégorie ne peut pas être supprimée. ' +
                        'Vérifiez si elle est associée à des produits.'

                } else if (!error.response) {

                    message =
                        'Impossible de contacter le serveur. ' +
                        'Vérifiez votre connexion.'
                }
            }

            setErreur(message)

        } finally {

            verrouRef.current = false

            setSuppression(false)
        }
    }


    // ==============================================
    // AFFICHAGE
    // ==============================================

    return (

        <dialog
            ref={dialogRef}
            className="confirmation-suppression-dialog"
            aria-labelledby="confirmation-suppression-title"
            aria-describedby="confirmation-suppression-description"
            onCancel={(event) => {

                event.preventDefault()

                if (!verrouRef.current) {
                    onAnnuler()
                }
            }}
        >

            <header className="confirmation-suppression-header">

                <div className="confirmation-suppression-icon">

                    <TriangleAlert size={28} />

                </div>

                <button
                    type="button"
                    className="confirmation-suppression-close"
                    onClick={onAnnuler}
                    disabled={suppression}
                    aria-label="Fermer la confirmation"
                >

                    <X size={22} />

                </button>

            </header>

            <div className="confirmation-suppression-body">

                <h2 id="confirmation-suppression-title">

                    Supprimer la catégorie ?

                </h2>

                <p id="confirmation-suppression-description">

                    Êtes-vous sûr de vouloir supprimer
                    la catégorie{' '}

                    <strong>
                        « {nomCategorie} »
                    </strong>

                    {' '}?

                </p>

                <p className="confirmation-suppression-warning">

                    Cette action est irréversible.
                    Une catégorie associée à des produits
                    ne pourra pas être supprimée.

                </p>

                {erreur && (

                    <div
                        className="confirmation-suppression-error"
                        role="alert"
                    >

                        <CircleAlert size={20} />

                        <span>{erreur}</span>

                    </div>

                )}

            </div>

            <footer className="confirmation-suppression-footer">

                <button
                    ref={annulerRef}
                    type="button"
                    className="confirmation-suppression-cancel"
                    onClick={onAnnuler}
                    disabled={suppression}
                >

                    Annuler

                </button>

                <button
                    type="button"
                    className="confirmation-suppression-confirm"
                    onClick={() => void supprimer()}
                    disabled={suppression}
                >

                    {suppression ? (

                        <LoaderCircle
                            size={18}
                            className="confirmation-suppression-spinner"
                        />

                    ) : (

                        <Trash2 size={18} />

                    )}

                    {suppression
                        ? 'Suppression...'
                        : 'Supprimer'}

                </button>

            </footer>

        </dialog>
    )
}

export default ConfirmationSuppression
