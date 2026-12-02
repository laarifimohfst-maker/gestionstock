import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import MainLayout from './layouts/MainLayout'

const Login = lazy(() => import('./pages/auth/Login'))
const AccessDenied = lazy(() => import('./pages/AccessDenied'))
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'))
const Categories = lazy(() => import('./pages/categories/Categories'))
const Fournisseurs = lazy(() => import('./pages/fournisseurs/Fournisseurs'))
const Produits = lazy(() => import('./pages/produits/Produits'))
const Entrepots = lazy(() => import('./pages/entrepots/Entrepots'))
const Stocks = lazy(() => import('./pages/stocks/Stocks'))
const Mouvements = lazy(() => import('./pages/mouvements/Mouvements'))
const Utilisateurs = lazy(() => import('./pages/utilisateurs/Utilisateurs'))

const App = () => {
  return (
    <Suspense
      fallback={
        <div style={{ padding: '30px', textAlign: 'center' }}>
          Chargement...
        </div>
      }
    >
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/access-denied" element={<AccessDenied />} />

            <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
              <Route path="/produits" element={<Produits />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/fournisseurs" element={<Fournisseurs />} />
              <Route path="/entrepots" element={<Entrepots />} />
              <Route path="/utilisateurs" element={<Utilisateurs />} />
            </Route>

            <Route
              element={
                <RoleRoute allowedRoles={['ADMIN', 'GESTIONNAIRE']} />
              }
            >
              <Route path="/stocks" element={<Stocks />} />
              <Route path="/mouvements" element={<Mouvements />} />
            </Route>
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App