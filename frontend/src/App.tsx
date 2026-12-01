
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import AccessDenied from './pages/AccessDenied'
import Dashboard from './pages/dashboard/Dashboard'

import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'

import MainLayout from './layouts/MainLayout'

const App = () => {

    return (
        <Routes>

            {/* Route publique */}

            <Route
                path="/login"
                element={<Login />}
            />


            {/* Routes protégées */}

            <Route element={<ProtectedRoute />}>

                {/* Layout principal */}

                <Route element={<MainLayout />}>

                    {/* Pages communes */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/access-denied"
                        element={<AccessDenied />}
                    />


                    {/* Routes réservées aux administrateurs */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={['ADMIN']}
                            />
                        }
                    >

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
                            path="/utilisateurs"
                            element={<h1>Gestion des utilisateurs</h1>}
                        />

                    </Route>


                    {/* Routes ADMIN et GESTIONNAIRE */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={[
                                    'ADMIN',
                                    'GESTIONNAIRE'
                                ]}
                            />
                        }
                    >

                        <Route
                            path="/stocks"
                            element={<h1>Gestion des stocks</h1>}
                        />

                        <Route
                            path="/mouvements"
                            element={<h1>Mouvements de stock</h1>}
                        />

                    </Route>

                </Route>

            </Route>


            {/* Redirection de la racine */}

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />


            {/* Route inconnue */}

            <Route
                path="*"
                element={<Navigate to="/dashboard" replace />}
            />

        </Routes>
    )
}

export default App
