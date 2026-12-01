import {
    Routes,
    Route,
    Navigate
} from 'react-router-dom'

import Login from './pages/auth/Login'
import AccessDenied from './pages/AccessDenied'

import Dashboard from './pages/dashboard/Dashboard'
import Categories from './pages/categories/Categories'
import Fournisseurs from './pages/fournisseurs/Fournisseurs'
import Produits from './pages/produits/Produits'
import Entrepots from './pages/entrepots/Entrepots'
import Stocks from './pages/stocks/Stocks'
import Mouvements from './pages/mouvements/Mouvements'

import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'

import MainLayout from './layouts/MainLayout'

const App = () => {

    return (

        <Routes>

            <Route
                path="/login"
                element={<Login />}
            />

            <Route element={<ProtectedRoute />}>

                <Route element={<MainLayout />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/access-denied"
                        element={<AccessDenied />}
                    />

                    {/* Routes administrateur */}

                    <Route
                        element={
                            <RoleRoute allowedRoles={['ADMIN']} />
                        }
                    >

                        <Route
                            path="/produits"
                            element={<Produits />}
                        />

                        <Route
                            path="/categories"
                            element={<Categories />}
                        />

                        <Route
                            path="/fournisseurs"
                            element={<Fournisseurs />}
                        />

                        <Route
                            path="/entrepots"
                            element={<Entrepots />}
                        />

                        <Route
                            path="/utilisateurs"
                            element={<h1>Gestion des utilisateurs</h1>}
                        />

                    </Route>

                    {/* Routes communes */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={['ADMIN', 'GESTIONNAIRE']}
                            />
                        }
                    >

                        <Route
                            path="/stocks"
                            element={<Stocks />}
                        />

                        <Route
                            path="/mouvements"
                            element={<Mouvements />}
                        />

                    </Route>

                </Route>

            </Route>

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route
                path="*"
                element={<Navigate to="/dashboard" replace />}
            />

        </Routes>
    )
}

export default App