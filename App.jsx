import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Billing from './pages/Billing';
import History from './pages/History';
import { LogOut, Coffee, LayoutDashboard, ReceiptText, History as HistoryIcon } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
    const { token, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!token) return <Navigate to="/login" />;
    return children;
};

const Navbar = () => {
    const { logout } = useAuth();
    return (
        <nav className="navbar">
            <div className="logo">
                <Coffee size={24} />
                <span>Tea Shop POS</span>
            </div>
            <div className="nav-links">
                <Link to="/" className="nav-link">
                    <LayoutDashboard size={20} />
                    <span>Products</span>
                </Link>
                <Link to="/billing" className="nav-link">
                    <ReceiptText size={20} />
                    <span>Billing</span>
                </Link>
                <Link to="/history" className="nav-link">
                    <HistoryIcon size={20} />
                    <span>History</span>
                </Link>
            </div>
            <button onClick={logout} className="btn btn-secondary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
                <LogOut size={18} />
                <span>Logout</span>
            </button>
        </nav>
    );
};

const AppContent = () => {
    const { token } = useAuth();
    
    return (
        <div className="app-container">
            {token && <Navbar />}
            <main className="main-content">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/billing" element={
                        <ProtectedRoute>
                            <Billing />
                        </ProtectedRoute>
                    } />
                    <Route path="/history" element={
                        <ProtectedRoute>
                            <History />
                        </ProtectedRoute>
                    } />
                </Routes>
            </main>
        </div>
    );
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppContent />
            </Router>
        </AuthProvider>
    );
}

export default App;
