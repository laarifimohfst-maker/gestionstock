export type TypeMouvement =
    'ENTREE' | 'SORTIE' | 'TRANSFERT'

export interface Mouvement {

    id: number
    type: TypeMouvement
    quantite: number

    produitId: number | null
    produitReference: string | null
    produitNom: string | null

    stockSourceId: number | null
    entrepotSource: string | null

    stockDestinationId: number | null
    entrepotDestination: string | null

    quantiteSourceAvant: number | null
    quantiteSourceApres: number | null

    quantiteDestinationAvant: number | null
    quantiteDestinationApres: number | null

    motif: string | null
    dateMouvement: string
}

export interface MouvementRequest {

    type: TypeMouvement
    quantite: number

    stockSourceId: number | null
    stockDestinationId: number | null

    motif: string | null
}

export type FiltreMouvement =
    'TOUS' | TypeMouvement