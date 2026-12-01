import { z } from 'zod'

export const produitSchema = z.object({

    reference: z.string()
        .trim()
        .min(1, 'La référence est obligatoire')
        .max(
            60,
            'La référence ne doit pas dépasser 60 caractères'
        ),

    nom: z.string()
        .trim()
        .min(1, 'Le nom est obligatoire')
        .max(
            150,
            'Le nom ne doit pas dépasser 150 caractères'
        ),

    description: z.string()
        .trim()
        .max(
            1000,
            'La description ne doit pas dépasser 1000 caractères'
        ),

    prixUnitaire: z.string()
        .trim()
        .min(1, 'Le prix est obligatoire')
        .regex(
            /^\d{1,10}([.,]\d{1,2})?$/,
            'Saisissez un prix positif ou nul avec 2 décimales maximum'
        ),

    categorieId: z.string()
        .regex(
            /^[1-9]\d*$/,
            'La catégorie est obligatoire'
        ),

    fournisseurId: z.string()
        .regex(
            /^[1-9]\d*$/,
            'Le fournisseur est obligatoire'
        )
})

export type ProduitFormData =
    z.infer<typeof produitSchema>