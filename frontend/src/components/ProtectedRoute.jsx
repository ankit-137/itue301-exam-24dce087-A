import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';

function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useContext(AuthContext);

  // Redirect unauthenticated users to the login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If a specific role is required, verify the user's role matches
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
