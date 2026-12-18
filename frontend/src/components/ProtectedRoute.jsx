import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
    const { user, token, loading } = useAuth();

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading session...</div>;
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
        // Redirect somewhere safe if not authorized
        return <Navigate to="/" replace />;
    }

    return children;
}
