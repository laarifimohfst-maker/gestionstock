import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const AccessDenied = () => {
  return (
    <section
      style={{
        minHeight: '65vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: '16px',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ShieldAlert size={44} />
      </div>

      <h1
        style={{
          fontSize: '48px',
          color: '#0f172a',
          margin: 0,
        }}
      >
        403
      </h1>

      <h2 style={{ color: '#0f172a', margin: 0 }}>
        Accès refusé
      </h2>

      <p
        style={{
          color: '#64748b',
          maxWidth: '420px',
          lineHeight: 1.6,
        }}
      >
        Vous ne disposez pas des autorisations nécessaires
        pour accéder à cette page.
      </p>

      <Link
        to="/dashboard"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 20px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: 600,
        }}
      >
        <ArrowLeft size={18} />
        Retour au tableau de bord
      </Link>
    </section>
  )
}

export default AccessDenied