import { z } from 'zod'

export const entrepotSchema = z.object({

    code: z.string()
        .trim()
        .min(1, 'Le code est obligatoire')
        .max(
            30,
            'Le code ne doit pas dépasser 30 caractères'
        ),

    nom: z.string()
        .trim()
        .min(1, 'Le nom est obligatoire')
        .max(
            150,
            'Le nom ne doit pas dépasser 150 caractères'
        ),

    adresse: z.string()
        .trim()
        .max(
            255,
            'L’adresse ne doit pas dépasser 255 caractères'
        ),

    description: z.string()
        .trim()
        .max(
            500,
            'La description ne doit pas dépasser 500 caractères'
        )
})

export type EntrepotFormData =
    z.infer<typeof entrepotSchema>