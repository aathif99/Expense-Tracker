import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutGrid, PlusCircle, Shield, TrendingUp } from 'lucide-react';

/**
 * Navbar Component
 * 
 * Renders at the top of our page. It queries the user's login state and role 
 * from useAuth() to display navigation links dynamically.
 */
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // To highlight the active page link

  // Helper function to check if a route is currently active
  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  };

  // If no user is logged in, do not render the Navbar
  if (!user) return null;

  return (
    <nav style={{
      background: 'var(--bg-card)',
      backdropFilter: 'var(--backdrop-blur)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '1rem 1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      {/* Brand Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', fontSize: '1.25rem' }}>
        <TrendingUp size={22} style={{ color: 'var(--color-primary)' }} />
        <span className="text-gradient">SpendWise</span>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {/* User-only links */}
        {user.role === 'user' && (
          <>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: isActive('/') ? 'var(--color-primary)' : 'var(--text-secondary)',
                fontWeight: isActive('/') ? '600' : '400'
              }}
            >
              <LayoutGrid size={18} />
              Dashboard
            </Link>
            <Link
              to="/add-expense"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: isActive('/add-expense') ? 'var(--color-primary)' : 'var(--text-secondary)',
                fontWeight: isActive('/add-expense') ? '600' : '400'
              }}
            >
              <PlusCircle size={18} />
              Add Expense
            </Link>
          </>
        )}

        {/* Admin-only links */}
        {user.role === 'admin' && (
          <Link
            to="/admin"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: isActive('/admin') ? 'var(--color-primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/admin') ? '600' : '400'
            }}
          >
            <Shield size={18} style={{ color: 'var(--color-warning)' }} />
            Admin Panel
          </Link>
        )}
      </div>

      {/* User Actions Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-primary)' }}>
            {user.name}
          </div>
          <div style={{
            fontSize: '0.75rem',
            color: user.role === 'admin' ? 'var(--color-warning)' : 'var(--color-primary)',
            fontWeight: '600',
            textTransform: 'uppercase'
          }}>
            {user.role}
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="btn btn-secondary"
          style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}
          title="Log Out"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
