import {
  useState,
  useEffect,
  type ReactNode,
} from 'react'

import type {
  AuthResponse,
  LoginRequest,
} from '../services/authService'

import { login as loginService } from '../services/authService'
import { AuthContext } from './auth-context'

import {
  obtenirExpirationToken,
  tokenEstValide,
  supprimerSession,
  expirerSession,
  SESSION_EXPIRED_EVENT,
} from '../utils/session'

interface AuthProviderProps {
  children: ReactNode
}

const normalizeRole = (role: string): string => {
  return role.replace(/^ROLE_/, '')
}

const restaurerSession = (): AuthResponse | null => {
  const token = localStorage.getItem('token')
  const email = localStorage.getItem('email')
  const role = normalizeRole(
    localStorage.getItem('role') || ''
  )

  if (
    !token ||
    !email ||
    !tokenEstValide(token) ||
    !['ADMIN', 'GESTIONNAIRE'].includes(role)
  ) {
    return null
  }

  return {
    accessToken: token,
    tokenType: 'Bearer',
    expiresIn: obtenirExpirationToken(token) - Date.now(),
    email,
    role,
  }
}

export const AuthProvider = ({
  children,
}: AuthProviderProps) => {
  const [user, setUser] = useState<AuthResponse | null>(
    restaurerSession
  )

  const isAuthenticated = user !== null

  useEffect(() => {
    const gererExpiration = () => {
      setUser(null)
    }

    const synchroniserSession = (event: StorageEvent) => {
      if (event.key === 'token' || event.key === null) {
        setUser(restaurerSession())
      }
    }

    window.addEventListener(
      SESSION_EXPIRED_EVENT,
      gererExpiration
    )

    window.addEventListener(
      'storage',
      synchroniserSession
    )

    return () => {
      window.removeEventListener(
        SESSION_EXPIRED_EVENT,
        gererExpiration
      )

      window.removeEventListener(
        'storage',
        synchroniserSession
      )
    }
  }, [])

  useEffect(() => {
    if (!user) {
      const token = localStorage.getItem('token')

      if (token && !tokenEstValide(token)) {
        supprimerSession()
      }

      return
    }

    const token = user.accessToken
    let timer: number

    const verifierExpiration = () => {
      window.clearTimeout(timer)

      const dureeRestante =
        obtenirExpirationToken(token) - Date.now()

      if (dureeRestante <= 0) {
        expirerSession(token)
        return
      }

      timer = window.setTimeout(
        verifierExpiration,
        Math.min(dureeRestante, 2147483647)
      )
    }

    verifierExpiration()

    window.addEventListener('focus', verifierExpiration)

    document.addEventListener(
      'visibilitychange',
      verifierExpiration
    )

    return () => {
      window.clearTimeout(timer)

      window.removeEventListener(
        'focus',
        verifierExpiration
      )

      document.removeEventListener(
        'visibilitychange',
        verifierExpiration
      )
    }
  }, [user])

  const login = async (
    credentials: LoginRequest
  ): Promise<void> => {
    const response = await loginService(credentials)

    const normalizedResponse: AuthResponse = {
      ...response,
      role: normalizeRole(response.role),
    }

    if (!tokenEstValide(normalizedResponse.accessToken)) {
      throw new Error('Le token reçu est invalide ou expiré.')
    }

    if (
      !['ADMIN', 'GESTIONNAIRE'].includes(
        normalizedResponse.role
      )
    ) {
      throw new Error('Le rôle utilisateur est invalide.')
    }

    localStorage.setItem('email', normalizedResponse.email)
    localStorage.setItem('role', normalizedResponse.role)
    localStorage.setItem('token', normalizedResponse.accessToken)

    setUser(normalizedResponse)
  }

  const logout = (): void => {
    supprimerSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}