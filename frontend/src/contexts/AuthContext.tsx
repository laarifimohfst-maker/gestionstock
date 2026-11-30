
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
            role: localStorage.getItem('role') || ''
        }
    })

    const isAuthenticated = user !== null

    const login = async (credentials: LoginRequest): Promise<void> => {

        const response = await loginService(credentials)

        localStorage.setItem('token', response.accessToken)
        localStorage.setItem('email', response.email)
        localStorage.setItem('role', response.role)

        setUser(response)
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
