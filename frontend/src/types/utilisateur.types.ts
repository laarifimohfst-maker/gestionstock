export type RoleUtilisateur = 'ADMIN' | 'GESTIONNAIRE'

export interface Utilisateur {
    id: number
    nom: string
    email: string
    role: RoleUtilisateur
    actif: boolean
    dateCreation: string
}

export interface UtilisateurRequest {
    nom: string
    email: string
    motDePasse: string
}

export type FiltreRole = 'TOUS' | RoleUtilisateur

export type FiltreStatut = 'TOUS' | 'ACTIF' | 'INACTIF'