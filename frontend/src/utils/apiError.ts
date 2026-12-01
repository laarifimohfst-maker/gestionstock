import { isAxiosError } from 'axios'


interface ApiErrorResponse {

    timestamp?: string

    status?: number

    error?: string

    message?: string

    messages?: Record<string, string>
}


export const obtenirMessageErreur = (
    erreur: unknown,
    messageParDefaut = 'Une erreur est survenue.'
): string => {

    if (!isAxiosError<ApiErrorResponse>(erreur)) {

        return messageParDefaut
    }

    if (!erreur.response) {

        return (
            'Impossible de contacter le serveur. ' +
            'Vérifiez votre connexion et réessayez.'
        )
    }

    const statut = erreur.response.status

    const donnees = erreur.response.data


    // AUTHENTIFICATION

    if (statut === 401) {

        return (
            'Votre session a expiré ou est invalide. ' +
            'Veuillez vous reconnecter.'
        )
    }


    // AUTORISATION

    if (statut === 403) {

        return (
            'Vous ne disposez pas des autorisations nécessaires.'
        )
    }


    // ERREUR INTERNE

    if (statut >= 500) {

        return (
            'Une erreur interne est survenue. ' +
            'Veuillez réessayer ultérieurement.'
        )
    }


    // ERREURS DE VALIDATION

    if (
        statut === 400 &&
        donnees?.messages &&
        typeof donnees.messages === 'object'
    ) {

        const messages = Object.values(
            donnees.messages
        ).filter(
            (message) =>
                typeof message === 'string' &&
                message.trim().length > 0
        )

        if (messages.length > 0) {

            return messages.join(' — ')
        }
    }


    // MESSAGE METIER DU BACKEND

    if (
        typeof donnees?.message === 'string' &&
        donnees.message.trim()
    ) {

        return donnees.message
    }


    // RESSOURCE INTROUVABLE

    if (statut === 404) {

        return 'La ressource demandée est introuvable.'
    }


    // CONFLIT METIER

    if (statut === 409) {

        return (
            'Cette opération est incompatible ' +
            'avec les données existantes.'
        )
    }

    return messageParDefaut
}