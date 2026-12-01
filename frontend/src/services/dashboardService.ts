
import api from './api'

import type { DashboardResponse } from '../types/dashboard.types'


// ==================================================
// RECUPERER LES STATISTIQUES DU DASHBOARD
// ==================================================

export const obtenirStatistiques = async (): Promise<DashboardResponse> => {

    const response = await api.get<DashboardResponse>(
        '/api/dashboard/statistiques'
    )

    return response.data
}
