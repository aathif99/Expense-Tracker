import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

/**
 * AdminRoute Component
 * 
 * Protects pages from normal users.
 * First checks if user is logged in, and then checks if their role is "admin".
 * Redirects unauthorized users back to the primary User Dashboard (root).
 */
function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  // 1. Show loading state if session loading is not complete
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
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Verifying admin authorization...</p>
      </div>
    );
  }

  // 2. Grant entry if user exists and has "admin" role; else redirect to primary homepage
  return (user && user.role === 'admin') ? children : <Navigate to="/" replace />;
}

export default AdminRoute;
