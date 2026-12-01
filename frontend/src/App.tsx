
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import AccessDenied from './pages/AccessDenied'

import Dashboard from './pages/dashboard/Dashboard'
import Categories from './pages/categories/Categories'

import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'

import MainLayout from './layouts/MainLayout'


const App = () => {

    return (

        <Routes>

            {/* ROUTE PUBLIQUE */}

            <Route
                path="/login"
                element={<Login />}
            />


            {/* ROUTES PROTEGEES */}

            <Route element={<ProtectedRoute />}>

                <Route element={<MainLayout />}>

                    {/* PAGES COMMUNES */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/access-denied"
                        element={<AccessDenied />}
                    />


                    {/* ROUTES ADMINISTRATEUR */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={['ADMIN']}
                            />
                        }
                    >

                        <Route
                            path="/produits"
                            element={
                                <h1>Gestion des produits</h1>
                            }
                        />

                        <Route
                            path="/categories"
                            element={<Categories />}
                        />

                        <Route
                            path="/fournisseurs"
                            element={
                                <h1>Gestion des fournisseurs</h1>
                            }
                        />

                        <Route
                            path="/entrepots"
                            element={
                                <h1>Gestion des entrepôts</h1>
                            }
                        />

                        <Route
                            path="/utilisateurs"
                            element={
                                <h1>Gestion des utilisateurs</h1>
                            }
                        />

                    </Route>


                    {/* ROUTES ADMIN ET GESTIONNAIRE */}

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
                            element={
                                <h1>Gestion des stocks</h1>
                            }
                        />

                        <Route
                            path="/mouvements"
                            element={
                                <h1>Mouvements de stock</h1>
                            }
                        />

                    </Route>

                </Route>

            </Route>


            {/* REDIRECTION DE LA RACINE */}

            <Route
                path="/"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />


            {/* ROUTE INCONNUE */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>
    )
}

export default App
