export interface Produit {
    id: number
    reference: string
    nom: string
    description: string | null
    prixUnitaire: number
    actif: boolean
    categorieId: number
    categorieNom: string
    fournisseurId: number
    fournisseurNom: string
}

export interface ProduitRequest {
    reference: string
    nom: string
    description: string | null
    prixUnitaire: number
    categorieId: number
    fournisseurId: number
}