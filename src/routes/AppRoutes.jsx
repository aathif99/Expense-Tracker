import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import Page views
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import AddExpense from '../pages/AddExpense';
import EditExpense from '../pages/EditExpense';
import AdminDashboard from '../pages/AdminDashboard';

// Import Security guard components
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

/**
 * HomeRoute Gatekeeper
 * 
 * Determines whether a logged-in user should land on the User Dashboard 
 * or the Admin Panel depending on their role.
 */
function HomeRoute() {
  const { user } = useAuth();

  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  return <Dashboard />;
}

/**
 * AppRoutes Component
 * 
 * Defines all endpoint paths and surrounds protected endpoints 
 * with the matching guard wrappers.
 */
function AppRoutes() {
  return (
    <Routes>
      {/* 1. Public Routes (Accessible by anyone, redirects handled inside pages if already logged in) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 2. Protected User Routes (Require authentication) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomeRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-expense"
        element={
          <ProtectedRoute>
            <AddExpense />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-expense/:id"
        element={
          <ProtectedRoute>
            <EditExpense />
          </ProtectedRoute>
        }
      />

      {/* 3. Protected Admin Routes (Require admin role) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* 4. Fallback Redirect (Redirect any unknown URL paths to home) */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
