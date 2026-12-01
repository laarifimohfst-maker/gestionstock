import api from './api'

import type {
    Produit,
    ProduitRequest
} from '../types/produit.types'

const BASE_URL = '/api/produits'


// CONSULTER TOUS LES PRODUITS

export const obtenirTousLesProduits =
    async (): Promise<Produit[]> => {

        const response =
            await api.get<Produit[]>(BASE_URL)

        return response.data
    }


// CONSULTER UN PRODUIT

export const obtenirProduitParId = async (
    id: number
): Promise<Produit> => {

    const response = await api.get<Produit>(
        `${BASE_URL}/${id}`
    )

    return response.data
}


// AJOUTER UN PRODUIT

export const ajouterProduit = async (
    produit: ProduitRequest
): Promise<Produit> => {

    const response = await api.post<Produit>(
        BASE_URL,
        produit
    )

    return response.data
}


// MODIFIER UN PRODUIT

export const modifierProduit = async (
    id: number,
    produit: ProduitRequest
): Promise<Produit> => {

    const response = await api.put<Produit>(
        `${BASE_URL}/${id}`,
        produit
    )

    return response.data
}


// ACTIVER UN PRODUIT

export const activerProduit = async (
    id: number
): Promise<void> => {

    await api.patch(`${BASE_URL}/${id}/activer`)
}


// DESACTIVER UN PRODUIT

export const desactiverProduit = async (
    id: number
): Promise<void> => {

    await api.patch(`${BASE_URL}/${id}/desactiver`)
}