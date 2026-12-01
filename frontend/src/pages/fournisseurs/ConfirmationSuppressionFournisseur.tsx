import { useEffect, useRef, useState } from 'react'

import {
    TriangleAlert,
    Trash2,
    LoaderCircle,
    CircleAlert,
    X
} from 'lucide-react'

import {
    obtenirMessageErreur
} from '../../utils/apiError'


interface ConfirmationSuppressionProps {

    nomFournisseur: string

    onAnnuler: () => void

    onConfirmer: () => Promise<void>
}


const ConfirmationSuppressionFournisseur = ({
    nomFournisseur,
    onAnnuler,
    onConfirmer
}: ConfirmationSuppressionProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null)

    const annulerRef =
        useRef<HTMLButtonElement>(null)

    const verrouRef = useRef(false)

    const [suppression, setSuppression] =
        useState(false)

    const [erreur, setErreur] =
        useState<string | null>(null)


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

            setErreur(
                obtenirMessageErreur(
                    error,
                    'Impossible de supprimer le fournisseur.'
                )
            )

        } finally {

            verrouRef.current = false

            setSuppression(false)
        }
    }


    return (

        <dialog
            ref={dialogRef}
            className="fournisseur-dialog fournisseur-delete-dialog"
            aria-labelledby="fournisseur-delete-title"
            aria-describedby="fournisseur-delete-description"
            onCancel={(event) => {

                event.preventDefault()

                if (!verrouRef.current) {

                    onAnnuler()
                }
            }}
        >

            <header className="fournisseur-modal-header">

                <div className="fournisseur-modal-icon fournisseur-danger-icon">

                    <TriangleAlert size={28} />

                </div>

                <button
                    type="button"
                    className="fournisseur-close-button"
                    onClick={onAnnuler}
                    disabled={suppression}
                    aria-label="Fermer la confirmation"
                >

                    <X size={22} />

                </button>

            </header>


            <div className="fournisseur-modal-body">

                <h2 id="fournisseur-delete-title">

                    Supprimer le fournisseur ?

                </h2>

                <p id="fournisseur-delete-description">

                    Êtes-vous sûr de vouloir supprimer
                    le fournisseur{' '}

                    <strong>
                        « {nomFournisseur} »
                    </strong>

                    {' '}?

                </p>

                <div className="fournisseur-warning">

                    Cette action est irréversible.
                    Un fournisseur associé à des produits
                    ne pourra pas être supprimé.

                </div>

                {erreur && (

                    <div
                        className="fournisseur-error-banner"
                        role="alert"
                    >

                        <CircleAlert size={20} />

                        <span>{erreur}</span>

                    </div>

                )}

            </div>


            <footer className="fournisseur-modal-footer">

                <button
                    ref={annulerRef}
                    type="button"
                    className="fournisseur-secondary-button"
                    onClick={onAnnuler}
                    disabled={suppression}
                >

                    Annuler

                </button>

                <button
                    type="button"
                    className="fournisseur-danger-button"
                    onClick={() => void supprimer()}
                    disabled={suppression}
                >

                    {suppression ? (

                        <LoaderCircle
                            size={18}
                            className="fournisseur-spinner"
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

export default ConfirmationSuppressionFournisseur