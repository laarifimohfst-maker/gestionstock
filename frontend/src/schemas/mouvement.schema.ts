import { z } from 'zod'

export const mouvementSchema = z.object({

    type: z.enum([
        'ENTREE',
        'SORTIE',
        'TRANSFERT'
    ]),

    quantite: z.number({
        error: 'La quantité est obligatoire'
    })
        .int('La quantité doit être un entier')
        .positive('La quantité doit être supérieure à zéro')
        .max(2147483647, 'La quantité est trop élevée'),

    stockSourceId: z.number().int().min(0),

    stockDestinationId: z.number().int().min(0),

    motif: z.string()
        .trim()
        .max(500, 'Le motif ne doit pas dépasser 500 caractères')

}).superRefine((donnees, contexte) => {

    if (
        donnees.type !== 'ENTREE' &&
        donnees.stockSourceId === 0
    ) {
        contexte.addIssue({
            code: 'custom',
            path: ['stockSourceId'],
            message: 'Veuillez sélectionner un stock source'
        })
    }

    if (
        donnees.type !== 'SORTIE' &&
        donnees.stockDestinationId === 0
    ) {
        contexte.addIssue({
            code: 'custom',
            path: ['stockDestinationId'],
            message: 'Veuillez sélectionner un stock destination'
        })
    }

    if (
        donnees.type === 'TRANSFERT' &&
        donnees.stockSourceId > 0 &&
        donnees.stockSourceId === donnees.stockDestinationId
    ) {
        contexte.addIssue({
            code: 'custom',
            path: ['stockDestinationId'],
            message: 'Les deux stocks doivent être différents'
        })
    }
})

export type MouvementFormData =
    z.infer<typeof mouvementSchema>