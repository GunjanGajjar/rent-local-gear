import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ItemDetails = lazy(() => import('./pages/ItemDetails'));
const AddItem = lazy(() => import('./pages/AddItem'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Search = lazy(() => import('./pages/Search'));
const Profile = lazy(() => import('./pages/Profile'));

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

// Owner Route Component (for item listing)
const OwnerRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role === 'user') {
        // Show upgrade prompt or redirect
        return <Navigate to="/upgrade-to-owner" replace />;
    }

    return children;
};

// Page Loading Component
const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
    </div>
);

function App() {
    const { user, loading: authLoading } = useAuth();

    if (authLoading) {
        return <LoadingSpinner />;
    }

    return (
        <ErrorBoundary>
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Header />

                <main className="flex-1">
                    <Suspense fallback={<PageLoader />}>
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/search" element={<Search />} />
                            <Route path="/items/:id" element={<ItemDetails />} />


                            {/* Auth Routes */}
                            <Route 
                                path="/login" 
                                element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
                            />
                            <Route 
                                path="/register" 
                                element={user ? <Navigate to="/dashboard" replace /> : <Register />} 
                            />

                            {/* Protected Routes */}
                            <Route 
                                path="/dashboard/*" 
                                element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/profile" 
                                element={
                                    <ProtectedRoute>
                                        <Profile />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/checkout/:bookingId" 
                                element={
                                    <ProtectedRoute>
                                        <Checkout />
                                    </ProtectedRoute>
                                } 
                            />

                            {/* Owner Routes */}
                            <Route 
                                path="/add-item" 
                                element={
                                    <OwnerRoute>
                                        <AddItem />
                                    </OwnerRoute>
                                } 
                            />

                            {/* Category Routes */}
                            <Route path="/category/:category" element={<Search />} />
                            <Route path="/location/:location" element={<Search />} />

                            {/* 404 Route */}
                            <Route 
                                path="*" 
                                element={
                                    <div className="min-h-screen flex items-center justify-center">
                                        <div className="text-center">
                                            <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                                            <p className="text-gray-600 mb-8">Page not found</p>
                                            <button 
                                                onClick={() => window.history.back()} 
                                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                                            >
                                                Go Back
                                            </button>
                                        </div>
                                    </div>
                                } 
                            />
                        </Routes>
                    </Suspense>
                </main>

                <Footer />
            </div>
        </ErrorBoundary>
    );
}

export default App;
