export const SESSION_EXPIRED_EVENT = 'auth:session-expired'

export const obtenirExpirationToken = (token: string): number => {
  try {
    const parties = token.split('.')

    if (parties.length !== 3) {
      return 0
    }

    const base64 = parties[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const contenu = JSON.parse(atob(base64))

    if (typeof contenu.exp !== 'number' || !Number.isFinite(contenu.exp)) {
      return 0
    }

    return contenu.exp * 1000
  } catch {
    return 0
  }
}

export const tokenEstValide = (token: string): boolean => {
  return obtenirExpirationToken(token) > Date.now()
}

export const supprimerSession = (): void => {
  localStorage.removeItem('token')
  localStorage.removeItem('email')
  localStorage.removeItem('role')
}

export const expirerSession = (token: string): void => {
  if (localStorage.getItem('token') !== token) {
    return
  }

  supprimerSession()

  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
}