import {
  LayoutDashboard,
  Package,
  Layers,
  Truck,
  Warehouse,
  Boxes,
  ArrowLeftRight,
  Users,
  LogOut,
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Sidebar.css'

const menuItems = [
  {
    label: 'Tableau de bord',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'GESTIONNAIRE'],
  },
  {
    label: 'Produits',
    path: '/produits',
    icon: Package,
    roles: ['ADMIN'],
  },
  {
    label: 'Catégories',
    path: '/categories',
    icon: Layers,
    roles: ['ADMIN'],
  },
  {
    label: 'Fournisseurs',
    path: '/fournisseurs',
    icon: Truck,
    roles: ['ADMIN'],
  },
  {
    label: 'Entrepôts',
    path: '/entrepots',
    icon: Warehouse,
    roles: ['ADMIN'],
  },
  {
    label: 'Stocks',
    path: '/stocks',
    icon: Boxes,
    roles: ['ADMIN', 'GESTIONNAIRE'],
  },
  {
    label: 'Mouvements',
    path: '/mouvements',
    icon: ArrowLeftRight,
    roles: ['ADMIN', 'GESTIONNAIRE'],
  },
  {
    label: 'Utilisateurs',
    path: '/utilisateurs',
    icon: Users,
    roles: ['ADMIN'],
  },
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const visibleMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role ?? '')
  )

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Package size={25} />
        </div>

        <div className="sidebar-brand">
          <h2>Gestion Stock</h2>
          <p>Espace de gestion</p>
        </div>
      </div>

      <div className="sidebar-content">
        <p className="sidebar-section-title">
          MENU PRINCIPAL
        </p>

        <nav
          className="sidebar-nav"
          aria-label="Navigation principale"
        >
          {visibleMenuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Déconnexion</span>
        </button>

        <p className="sidebar-copyright">
          Gestion Stock © 2026
        </p>
      </div>
    </aside>
  )
}

export default Sidebar