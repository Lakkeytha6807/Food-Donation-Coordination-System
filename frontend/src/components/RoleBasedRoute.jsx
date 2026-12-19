import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleBasedRoute({ allowedRole, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    const redirectTarget =
      user?.role === 'donor' ? '/donor/dashboard' : '/receiver/dashboard';
    return <Navigate to={redirectTarget} replace />;
  }

  return children;
}
