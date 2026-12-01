
import { z } from 'zod'


// ==================================================
// SCHEMA DE VALIDATION D'UNE CATEGORIE
// ==================================================

export const categorieSchema = z.object({

    nom: z
        .string()
        .trim()
        .min(
            1,
            'Le nom de la catégorie est obligatoire'
        )
        .max(
            60,
            'Le nom ne doit pas dépasser 60 caractères'
        ),

    description: z
        .string()
        .trim()
        .max(
            500,
            'La description ne doit pas dépasser 500 caractères'
        )

})


// ==================================================
// TYPE DU FORMULAIRE
// ==================================================

export type CategorieFormData = z.infer<
    typeof categorieSchema
>
