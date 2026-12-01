export interface Stock {
    id: number

    produitId: number
    produitReference: string
    produitNom: string

    entrepotId: number
    entrepotCode: string
    entrepotNom: string

    quantiteDisponible: number
    seuilMinimal: number
    stockFaible: boolean
    dateMiseAJour: string
}

export interface StockRequest {
    produitId: number
    entrepotId: number
    seuilMinimal: number
}

export interface StockSeuilRequest {
    seuilMinimal: number
}

export type StatutStock =
    'NORMAL' | 'FAIBLE' | 'EPUISE'

export type FiltreStock =
    'TOUS' | StatutStock