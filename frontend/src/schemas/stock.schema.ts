import { z } from 'zod'

const seuilSchema = z.number({
    error: 'Le seuil minimal est obligatoire'
})
    .int('Le seuil doit être un nombre entier')
    .min(0, 'Le seuil doit être positif ou nul')
    .max(2147483647, 'Le seuil est trop élevé')

export const stockSchema = z.object({

    produitId: z.number({
        error: 'Veuillez sélectionner un produit'
    })
        .int()
        .positive('Veuillez sélectionner un produit'),

    entrepotId: z.number({
        error: 'Veuillez sélectionner un entrepôt'
    })
        .int()
        .positive('Veuillez sélectionner un entrepôt'),

    seuilMinimal: seuilSchema
})

export const stockSeuilSchema = z.object({
    seuilMinimal: seuilSchema
})

export type StockFormData =
    z.infer<typeof stockSchema>

export type StockSeuilFormData =
    z.infer<typeof stockSeuilSchema>