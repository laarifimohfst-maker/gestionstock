
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/auth/Login'


function App() {
  return (
    <Routes>
      {/* Route publique */}
      <Route path="/login" element={<Login />} />

      {/* Routes protégées */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/dashboard"
          element={<h1>Tableau de bord</h1>}
        />

        <Route
          path="/produits"
          element={<h1>Gestion des produits</h1>}
        />

        <Route
          path="/categories"
          element={<h1>Gestion des catégories</h1>}
        />

        <Route
          path="/fournisseurs"
          element={<h1>Gestion des fournisseurs</h1>}
        />

        <Route
          path="/entrepots"
          element={<h1>Gestion des entrepôts</h1>}
        />

        <Route
          path="/stocks"
          element={<h1>Gestion des stocks</h1>}
        />

        <Route
          path="/mouvements"
          element={<h1>Historique des mouvements</h1>}
        />
      </Route>

      {/* Redirections */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
