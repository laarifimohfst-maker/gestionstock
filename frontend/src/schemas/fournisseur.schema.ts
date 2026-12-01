import { z } from 'zod'


export const fournisseurSchema = z.object({

    nom: z.string()
        .trim()
        .min(
            1,
            'Le nom du fournisseur est obligatoire'
        )
        .max(
            150,
            'Le nom ne doit pas dépasser 150 caractères'
        ),

    email: z.string()
        .trim()
        .max(
            150,
            'L’email ne doit pas dépasser 150 caractères'
        )
        .refine(
            (email) =>
                email === '' ||
                z.email().safeParse(email).success,
            {
                message: 'L’adresse email est invalide'
            }
        ),

    telephone: z.string()
        .trim()
        .max(
            30,
            'Le téléphone ne doit pas dépasser 30 caractères'
        ),

    adresse: z.string()
        .trim()
        .max(
            150,
            'L’adresse ne doit pas dépasser 150 caractères'
        )
})


export type FournisseurFormData =
    z.infer<typeof fournisseurSchema>