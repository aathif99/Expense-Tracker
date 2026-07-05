import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

/**
 * ProtectedRoute Component
 * 
 * Ensures that only logged-in users can view the wrapped page.
 * If user is not logged in, it redirects them to the Login page.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // 1. Show a premium loading screen if Firebase is still verifying session status
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        gap: '1rem'
      }}>
        <Loader size={48} style={{
          color: 'var(--color-primary)',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Verifying security session...</p>
      </div>
    );
  }

  // 2. If authenticated, render children; otherwise, redirect to Login
  // "replace" prevents the user from going back to the protected page via the back button
  return user ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
