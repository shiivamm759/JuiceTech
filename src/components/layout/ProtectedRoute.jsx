import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * UNIT VI: PROTECTED ROUTE COMPONENT
 * Restricts access based on authentication status and user roles.
 */
export const ProtectedRoute = ({ children, adminOnly = false, customerOnly = false }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner message="Verifying authentication session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to role-appropriate login page and preserve intended destination
    return <Navigate to={adminOnly ? '/admin/login' : '/login'} state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    // Customers cannot access admin routes
    return <Navigate to="/dashboard" replace />;
  }

  if (customerOnly && isAdmin) {
    // Admins cannot access customer-only dashboard/account routes
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default ProtectedRoute;
