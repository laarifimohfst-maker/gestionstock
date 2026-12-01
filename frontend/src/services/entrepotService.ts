import api from './api'

import type {
    Entrepot,
    EntrepotRequest
} from '../types/entrepot.types'

const BASE_URL = '/api/entrepots'


// CONSULTER TOUS LES ENTREPOTS

export const obtenirTousLesEntrepots =
    async (): Promise<Entrepot[]> => {

        const response =
            await api.get<Entrepot[]>(BASE_URL)

        return response.data
    }


// CONSULTER UN ENTREPOT

export const obtenirEntrepotParId = async (
    id: number
): Promise<Entrepot> => {

    const response = await api.get<Entrepot>(
        `${BASE_URL}/${id}`
    )

    return response.data
}


// AJOUTER UN ENTREPOT

export const ajouterEntrepot = async (
    entrepot: EntrepotRequest
): Promise<Entrepot> => {

    const response = await api.post<Entrepot>(
        BASE_URL,
        entrepot
    )

    return response.data
}


// MODIFIER UN ENTREPOT

export const modifierEntrepot = async (
    id: number,
    entrepot: EntrepotRequest
): Promise<Entrepot> => {

    const response = await api.put<Entrepot>(
        `${BASE_URL}/${id}`,
        entrepot
    )

    return response.data
}


// DESACTIVER UN ENTREPOT

export const desactiverEntrepot = async (
    id: number
): Promise<void> => {

    await api.patch(
        `${BASE_URL}/${id}/desactiver`
    )
}


// REACTIVER UN ENTREPOT

export const reactiverEntrepot = async (
    id: number
): Promise<void> => {

    await api.patch(
        `${BASE_URL}/${id}/reactiver`
    )
}