import axios from 'axios'

import {
  tokenEstValide,
  expirerSession,
} from '../utils/session'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    if (config.url === '/api/auth/login') {
      return config
    }

    const token = localStorage.getItem('token')

    if (token) {
      if (!tokenEstValide(token)) {
        expirerSession(token)

        return Promise.reject(
          new Error('Votre session a expiré.')
        )
      }

      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== '/api/auth/login'
    ) {
      const authorization =
        error.config?.headers?.Authorization

      if (
        typeof authorization === 'string' &&
        authorization.startsWith('Bearer ')
      ) {
        expirerSession(authorization.substring(7))
      }
    }

    return Promise.reject(error)
  }
)

export default api