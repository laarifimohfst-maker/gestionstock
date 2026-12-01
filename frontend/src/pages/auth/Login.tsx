
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../contexts/AuthContext'
import './Login.css'

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  motDePasse: z.string().min(1, 'Le mot de passe est obligatoire'),
})

type LoginFormData = z.infer<typeof loginSchema>

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setServerError('')

    try {
      await login(data)
      navigate('/dashboard')
    } catch {
      setServerError('Email ou mot de passe incorrect.')
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <div className="login-logo">G</div>
          <h1>Gestion de Stock</h1>
          <p>Connectez-vous à votre espace de gestion</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="login-field">
            <label htmlFor="email">Adresse email</label>
            <input
              id="email"
              type="email"
              placeholder="exemple@email.com"
              autoComplete="email"
              {...register('email')}
            />
            {errors.email && (
              <p className="login-error">{errors.email.message}</p>
            )}
          </div>

          <div className="login-field">
            <label htmlFor="motDePasse">Mot de passe</label>
            <input
              id="motDePasse"
              type="password"
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              {...register('motDePasse')}
            />
            {errors.motDePasse && (
              <p className="login-error">{errors.motDePasse.message}</p>
            )}
          </div>

          {serverError && (
            <p className="login-server-error" role="alert">
              {serverError}
            </p>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <footer className="login-footer">
          © 2026 Gestion de Stock — Tous droits réservés
        </footer>
      </section>
    </main>
  )
}

export default Login
