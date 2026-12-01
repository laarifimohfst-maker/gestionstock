
// ==================================================
// DONNEES RECUES DEPUIS LE BACKEND
// ==================================================

export interface Categorie {

    id: number

    nom: string

    description: string | null
}


// ==================================================
// DONNEES ENVOYEES AU BACKEND
// ==================================================

export interface CategorieRequest {

    nom: string

    description?: string | null
}
