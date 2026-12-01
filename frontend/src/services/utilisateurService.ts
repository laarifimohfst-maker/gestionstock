import api from './api'

import type {
    Utilisateur,
    UtilisateurRequest
} from '../types/utilisateur.types'

const BASE_URL = '/api/utilisateurs'

export const obtenirTousLesUtilisateurs =
    async (): Promise<Utilisateur[]> => {
        const response = await api.get<Utilisateur[]>(BASE_URL)
        return response.data
    }

export const creerGestionnaire = async (
    donnees: UtilisateurRequest
): Promise<Utilisateur> => {
    const response = await api.post<Utilisateur>(
        BASE_URL,
        donnees
    )
    return response.data
}

export const activerUtilisateur = async (
    id: number
): Promise<Utilisateur> => {
    const response = await api.patch<Utilisateur>(
        `${BASE_URL}/${id}/activer`
    )
    return response.data
}

export const desactiverUtilisateur = async (
    id: number
): Promise<Utilisateur> => {
    const response = await api.patch<Utilisateur>(
        `${BASE_URL}/${id}/desactiver`
    )
    return response.data
}