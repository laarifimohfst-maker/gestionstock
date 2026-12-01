import api from './api'

import type {
    Fournisseur,
    FournisseurRequest
} from '../types/fournisseur.types'


const BASE_URL = '/api/fournisseurs'


// CONSULTER TOUS LES FOURNISSEURS

export const obtenirTousLesFournisseurs =
    async (): Promise<Fournisseur[]> => {

        const response =
            await api.get<Fournisseur[]>(BASE_URL)

        return response.data
    }


// CONSULTER UN FOURNISSEUR

export const obtenirFournisseurParId =
    async (id: number): Promise<Fournisseur> => {

        const response =
            await api.get<Fournisseur>(
                `${BASE_URL}/${id}`
            )

        return response.data
    }


// AJOUTER UN FOURNISSEUR

export const ajouterFournisseur = async (
    fournisseur: FournisseurRequest
): Promise<Fournisseur> => {

    const response =
        await api.post<Fournisseur>(
            BASE_URL,
            fournisseur
        )

    return response.data
}


// MODIFIER UN FOURNISSEUR

export const modifierFournisseur = async (
    id: number,
    fournisseur: FournisseurRequest
): Promise<Fournisseur> => {

    const response =
        await api.put<Fournisseur>(
            `${BASE_URL}/${id}`,
            fournisseur
        )

    return response.data
}


// SUPPRIMER UN FOURNISSEUR

export const supprimerFournisseur = async (
    id: number
): Promise<void> => {

    await api.delete(`${BASE_URL}/${id}`)
}