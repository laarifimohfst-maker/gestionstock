export interface Entrepot {
    id: number
    code: string
    nom: string
    adresse: string | null
    description: string | null
    actif: boolean
}

export interface EntrepotRequest {
    code: string
    nom: string
    adresse: string | null
    description: string | null
}