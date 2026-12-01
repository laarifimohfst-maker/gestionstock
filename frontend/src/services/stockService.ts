import api from './api'

import type {
    Stock,
    StockRequest,
    StockSeuilRequest
} from '../types/stock.types'

const BASE_URL = '/api/stocks'

export const obtenirTousLesStocks =
    async (): Promise<Stock[]> => {

        const response = await api.get<Stock[]>(BASE_URL)

        return response.data
    }

export const obtenirStockParId = async (
    id: number
): Promise<Stock> => {

    const response = await api.get<Stock>(
        `${BASE_URL}/${id}`
    )

    return response.data
}

export const obtenirStocksParProduit = async (
    produitId: number
): Promise<Stock[]> => {

    const response = await api.get<Stock[]>(
        `${BASE_URL}/produit/${produitId}`
    )

    return response.data
}

export const obtenirStocksParEntrepot = async (
    entrepotId: number
): Promise<Stock[]> => {

    const response = await api.get<Stock[]>(
        `${BASE_URL}/entrepot/${entrepotId}`
    )

    return response.data
}

export const creerStock = async (
    stock: StockRequest
): Promise<Stock> => {

    const response = await api.post<Stock>(
        BASE_URL,
        stock
    )

    return response.data
}

export const modifierSeuilMinimal = async (
    id: number,
    donnees: StockSeuilRequest
): Promise<Stock> => {

    const response = await api.patch<Stock>(
        `${BASE_URL}/${id}/seuil`,
        donnees
    )

    return response.data
}