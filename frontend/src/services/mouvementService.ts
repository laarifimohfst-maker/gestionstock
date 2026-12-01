import api from './api'

import type {
    Mouvement,
    MouvementRequest
} from '../types/mouvement.types'

const BASE_URL = '/api/mouvements'

export const obtenirTousLesMouvements =
    async (): Promise<Mouvement[]> => {

        const response = await api.get<Mouvement[]>(
            BASE_URL
        )

        return response.data
    }

export const obtenirMouvementsParStock = async (
    stockId: number
): Promise<Mouvement[]> => {

    const response = await api.get<Mouvement[]>(
        `${BASE_URL}/stock/${stockId}`
    )

    return response.data
}

export const effectuerMouvement = async (
    donnees: MouvementRequest
): Promise<Mouvement> => {

    const response = await api.post<Mouvement>(
        BASE_URL,
        donnees
    )

    return response.data
}