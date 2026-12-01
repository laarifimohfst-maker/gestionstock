
import { createContext } from 'react'

import type {
    AuthResponse,
    LoginRequest
} from '../services/authService'

export interface AuthContextType {
    user: AuthResponse | null
    isAuthenticated: boolean
    login: (credentials: LoginRequest) => Promise<void>
    logout: () => void
}

export const AuthContext =
    createContext<AuthContextType | undefined>(undefined)
