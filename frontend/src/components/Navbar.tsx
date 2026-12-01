import { Menu, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

interface NavbarProps {
  onToggleSidebar: () => void
  isSidebarOpen: boolean
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Tableau de bord',
  '/produits': 'Gestion des produits',
  '/categories': 'Gestion des catégories',
  '/fournisseurs': 'Gestion des fournisseurs',
  '/entrepots': 'Gestion des entrepôts',
  '/stocks': 'Gestion des stocks',
  '/mouvements': 'Mouvements de stock',
  '/utilisateurs': 'Gestion des utilisateurs',
}

const Navbar = ({
  onToggleSidebar,
  isSidebarOpen,
}: NavbarProps) => {
  const { user } = useAuth()
  const location = useLocation()

  const currentPage =
    pageTitles[location.pathname] ?? 'Gestion de Stock'

  const roleLabel =
    user?.role === 'ADMIN'
      ? 'Administrateur'
      : user?.role === 'GESTIONNAIRE'
        ? 'Gestionnaire'
        : 'Utilisateur'

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-button"
          onClick={onToggleSidebar}
          aria-label={
            isSidebarOpen
              ? 'Fermer le menu'
              : 'Ouvrir le menu'
          }
          aria-expanded={isSidebarOpen}
        >
          <Menu size={24} />
        </button>

        <h1 className="navbar-title">
          {currentPage}
        </h1>
      </div>

      <div className="navbar-right">
        <div className="navbar-separator" />

        <div className="navbar-profile">
          <div className="navbar-avatar">
            <UserRound size={22} />
          </div>

          <div className="navbar-user-info">
            <span className="navbar-user-name">
              {roleLabel}
            </span>

            <span className="navbar-user-email">
              {user?.email}
            </span>

            <span className="navbar-user-role">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar