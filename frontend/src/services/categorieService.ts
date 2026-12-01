
import api from './api'

import type {
    Categorie,
    CategorieRequest
} from '../types/categorie.types'


// ==================================================
// ENDPOINT PRINCIPAL
// ==================================================

const BASE_URL = '/api/categories'


// ==================================================
// RECUPERER TOUTES LES CATEGORIES
// ==================================================

export const obtenirToutesLesCategories =
    async (): Promise<Categorie[]> => {

        const response = await api.get<Categorie[]>(
            BASE_URL
        )

        return response.data
    }


// ==================================================
// RECUPERER UNE CATEGORIE PAR ID
// ==================================================

export const obtenirCategorieParId =
    async (id: number): Promise<Categorie> => {

        const response = await api.get<Categorie>(
            `${BASE_URL}/${id}`
        )

        return response.data
    }


// ==================================================
// AJOUTER UNE CATEGORIE
// ==================================================

export const ajouterCategorie =
    async (
        categorie: CategorieRequest
    ): Promise<Categorie> => {

        const response = await api.post<Categorie>(
            BASE_URL,
            categorie
        )

        return response.data
    }


// ==================================================
// MODIFIER UNE CATEGORIE
// ==================================================

export const modifierCategorie =
    async (
        id: number,
        categorie: CategorieRequest
    ): Promise<Categorie> => {

        const response = await api.put<Categorie>(
            `${BASE_URL}/${id}`,
            categorie
        )

        return response.data
    }


// ==================================================
// SUPPRIMER UNE CATEGORIE
// ==================================================

export const supprimerCategorie =
    async (id: number): Promise<void> => {

        await api.delete(
            `${BASE_URL}/${id}`
        )
    }
