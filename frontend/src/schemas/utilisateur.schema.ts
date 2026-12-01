import { z } from 'zod'

export const utilisateurSchema = z.object({
    nom: z.string()
        .trim()
        .min(1, 'Le nom est obligatoire')
        .max(100, 'Le nom ne doit pas dépasser 100 caractères'),

    email: z.string()
        .trim()
        .min(1, "L'email est obligatoire")
        .max(150, "L'email ne doit pas dépasser 150 caractères")
        .refine(
            email => z.email().safeParse(email).success,
            "Le format de l'email est invalide"
        ),

    motDePasse: z.string()
        .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
        .refine(
            valeur => valeur.trim().length > 0,
            'Le mot de passe est obligatoire'
        )
        .refine(
            valeur => new TextEncoder().encode(valeur).length <= 72,
            'Le mot de passe ne doit pas dépasser 72 octets'
        ),

    confirmationMotDePasse: z.string()
        .min(1, 'Veuillez confirmer le mot de passe')

}).refine(
    donnees => donnees.motDePasse === donnees.confirmationMotDePasse,
    {
        path: ['confirmationMotDePasse'],
        message: 'Les mots de passe ne correspondent pas'
    }
)

export type UtilisateurFormData =
    z.infer<typeof utilisateurSchema>