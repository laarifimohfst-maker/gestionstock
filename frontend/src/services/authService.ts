import api from './api'

export interface LoginRequest {
    email: string
    motDePasse: string
}

export interface AuthResponse {
    accessToken: string
    tokenType: string
    expiresIn: number
    email: string
    role: string
}

export const login = async (
    credentials: LoginRequest
): Promise<AuthResponse> => {

    const response = await api.post<AuthResponse>(
        '/api/auth/login',
        credentials
    )

    localStorage.setItem('token', response.data.accessToken)

    return response.data
}