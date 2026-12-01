import { useEffect, useRef } from 'react'

import {
    ArrowLeftRight,
    X,
    Package,
    CalendarDays,
    FileText
} from 'lucide-react'

import type {
    Mouvement
} from '../../types/mouvement.types'

interface MouvementDetailsProps {
    mouvement: Mouvement
    onFermer: () => void
}

const libelles = {
    ENTREE: 'Entrée de stock',
    SORTIE: 'Sortie de stock',
    TRANSFERT: 'Transfert de stock'
}

const MouvementDetails = ({
    mouvement,
    onFermer
}: MouvementDetailsProps) => {

    const dialogRef = useRef<HTMLDialogElement>(null)

    useEffect(() => {

        const dialog = dialogRef.current

        if (dialog && !dialog.open) {
            dialog.showModal()
        }

        return () => {
            if (dialog?.open) dialog.close()
        }

    }, [])

    return (

        <dialog
            ref={dialogRef}
            className="mouvement-dialog"
            aria-labelledby="mouvement-details-title"
            onCancel={event => {
                event.preventDefault()
                onFermer()
            }}
        >

            <header className="mouvement-modal-header">

                <div className="mouvement-modal-heading">

                    <div className="mouvement-icon mouvement-icon-blue">
                        <ArrowLeftRight size={25} />
                    </div>

                    <div>
                        <h2 id="mouvement-details-title">
                            Détails du mouvement
                        </h2>
                        <p>Mouvement #{mouvement.id}</p>
                    </div>

                </div>

                <button
                    type="button"
                    className="mouvement-close"
                    onClick={onFermer}
                    aria-label="Fermer"
                >
                    <X size={22} />
                </button>

            </header>

            <div className="mouvement-modal-body">

                <div className="mouvement-details-grid">

                    <div>
                        <span>Type de mouvement</span>
                        <strong>{libelles[mouvement.type]}</strong>
                    </div>

                    <div>
                        <span>Quantité</span>
                        <strong>{mouvement.quantite} unités</strong>
                    </div>

                    <div>
                        <span><Package size={15} /> Produit</span>
                        <strong>{mouvement.produitNom ?? '—'}</strong>
                    </div>

                    <div>
                        <span>Référence</span>
                        <strong>{mouvement.produitReference ?? '—'}</strong>
                    </div>

                    <div className="mouvement-detail-full">
                        <span><CalendarDays size={15} /> Date</span>
                        <strong>
                            {new Date(mouvement.dateMouvement)
                                .toLocaleString('fr-FR')}
                        </strong>
                    </div>

                </div>

                {mouvement.stockSourceId !== null && (

                    <section className="mouvement-detail-stock">

                        <h3>Stock source</h3>

                        <p>{mouvement.entrepotSource ?? '—'}</p>

                        <div className="mouvement-quantity-grid">

                            <div>
                                <span>Avant</span>
                                <strong>
                                    {mouvement.quantiteSourceAvant ?? '—'}
                                </strong>
                            </div>

                            <ArrowLeftRight size={22} />

                            <div>
                                <span>Après</span>
                                <strong className="red">
                                    {mouvement.quantiteSourceApres ?? '—'}
                                </strong>
                            </div>

                        </div>

                    </section>

                )}

                {mouvement.stockDestinationId !== null && (

                    <section className="mouvement-detail-stock">

                        <h3>Stock destination</h3>

                        <p>{mouvement.entrepotDestination ?? '—'}</p>

                        <div className="mouvement-quantity-grid">

                            <div>
                                <span>Avant</span>
                                <strong>
                                    {mouvement.quantiteDestinationAvant ?? '—'}
                                </strong>
                            </div>

                            <ArrowLeftRight size={22} />

                            <div>
                                <span>Après</span>
                                <strong className="green">
                                    {mouvement.quantiteDestinationApres ?? '—'}
                                </strong>
                            </div>

                        </div>

                    </section>

                )}

                <section className="mouvement-detail-stock">

                    <h3>
                        <FileText size={18} />
                        Motif du mouvement
                    </h3>

                    <p>
                        {mouvement.motif || 'Aucun motif renseigné.'}
                    </p>

                </section>

            </div>

            <footer className="mouvement-modal-footer">

                <button
                    type="button"
                    className="mouvement-secondary-button"
                    onClick={onFermer}
                >
                    Fermer
                </button>

            </footer>

        </dialog>
    )
}

export default MouvementDetails