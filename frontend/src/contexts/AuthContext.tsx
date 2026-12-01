import {
    createContext,
    useContext,
    useState,
    type ReactNode
} from 'react'

import type {
    AuthResponse,
    LoginRequest
} from '../services/authService'

import { login as loginService } from '../services/authService'

interface AuthContextType {
    user: AuthResponse | null
    isAuthenticated: boolean
    login: (credentials: LoginRequest) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
    children: ReactNode
}

// Normalisation des rôles retournés par le backend
const normalizeRole = (role: string): string => {
    return role.replace(/^ROLE_/, '')
}

export const AuthProvider = ({ children }: AuthProviderProps) => {

    const [user, setUser] = useState<AuthResponse | null>(() => {
        const token = localStorage.getItem('token')

        if (!token) {
            return null
        }

        return {
            accessToken: token,
            tokenType: 'Bearer',
            expiresIn: 0,
            email: localStorage.getItem('email') || '',
            role: normalizeRole(
                localStorage.getItem('role') || ''
            )
        }
    })

    const isAuthenticated = user !== null

    const login = async (credentials: LoginRequest): Promise<void> => {

        const response = await loginService(credentials)

        const normalizedResponse: AuthResponse = {
            ...response,
            role: normalizeRole(response.role)
        }

        localStorage.setItem(
            'token',
            normalizedResponse.accessToken
        )

        localStorage.setItem(
            'email',
            normalizedResponse.email
        )

        localStorage.setItem(
            'role',
            normalizedResponse.role
        )

        setUser(normalizedResponse)
    }

    const logout = (): void => {

        localStorage.removeItem('token')
        localStorage.removeItem('email')
        localStorage.removeItem('role')

        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = (): AuthContextType => {

    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            'useAuth doit être utilisé à l’intérieur de AuthProvider'
        )
    }

    return context
}