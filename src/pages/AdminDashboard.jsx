import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import {
  Users, DollarSign, Wallet, ShieldAlert, Calendar,
  Trash2, Coffee, Home, Droplet, Tv, Car, HeartPulse,
  ShoppingBag, BookOpen, HelpCircle, Loader, Filter
} from 'lucide-react';

/**
 * AdminDashboard Component
 * 
 * Demonstrates:
 * - Admin Operations: reading collections for all users and all expenses.
 * - Client-Side Joins: linking two independent Firestore collections (users & expenses) by userId.
 * - Tabbed UI States: using useState to toggle between different lists (statistics, users table, expenses table).
 * - Multi-collection Real-time Listeners: maintaining multiple onSnapshot subscriptions.
 */
function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // tabs: overview, users, expenses
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingExpenses, setLoadingExpenses] = useState(true);

  // Statistics counters
  const [totalSpentAll, setTotalSpentAll] = useState(0);

  /**
   * Listen to all registered users
   */
  useEffect(() => {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = [];
      snapshot.forEach((doc) => {
        usersList.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setUsers(usersList);
      setLoadingUsers(false);
    }, (error) => {
      console.error("Error loading admin users:", error);
      setLoadingUsers(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Listen to all expenses across all users
   */
  useEffect(() => {
    const expensesRef = collection(db, 'expenses');
    const q = query(expensesRef, orderBy('date', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const expensesList = [];
      let tempTotalSpent = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        expensesList.push({
          id: doc.id,
          ...data
        });
        tempTotalSpent += Number(data.amount || 0);
      });

      setExpenses(expensesList);
      setTotalSpentAll(tempTotalSpent);
      setLoadingExpenses(false);
    }, (error) => {
      console.error("Error loading admin expenses:", error);
      setLoadingExpenses(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Admin: Delete Any Expense
   */
  const handleDeleteExpense = async (id, title) => {
    if (window.confirm(`ADMIN ACTION: Are you sure you want to delete the expense "${title}"?`)) {
      try {
        await deleteDoc(doc(db, 'expenses', id));
      } catch (error) {
        console.error("Admin failed to delete expense:", error);
        alert('Admin permission required. Double check Firestore rules.');
      }
    }
  };

  // Helper: Retrieve a user's details for rendering on lists
  const getUserProfile = (userId) => {
    const found = users.find(u => u.uid === userId);
    return found ? { name: found.name, email: found.email } : { name: 'Unknown User', email: 'unknown@example.com' };
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(value);
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isPageLoading = loadingUsers || loadingExpenses;

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>

      {/* Admin Title Banner */}
      <div className="card" style={{
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(220, 38, 38, 0.05) 100%)',
        border: '1px solid rgba(245, 158, 11, 0.25)'
      }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert style={{ color: 'var(--color-warning)' }} />
          Admin Control Center
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          System oversight. You have full visibility of all registered users and their corresponding expense documents.
        </p>
      </div>

      {/* Overview Stat Widgets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        {/* Total Users Widget */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.1)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem',
            color: 'var(--color-primary)'
          }}>
            <Users size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase' }}>Total Users</p>
            <h3 style={{ fontSize: '1.6rem', marginTop: '0.1rem' }}>{isPageLoading ? '...' : users.length}</h3>
          </div>
        </div>

        {/* Total Transactions Widget */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{
            background: 'rgba(6, 182, 212, 0.1)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem',
            color: 'var(--color-info)'
          }}>
            <DollarSign size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase' }}>Total Expenses</p>
            <h3 style={{ fontSize: '1.6rem', marginTop: '0.1rem' }}>{isPageLoading ? '...' : expenses.length}</h3>
          </div>
        </div>

        {/* Total System Volume Widget */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem',
            color: 'var(--color-success)'
          }}>
            <Wallet size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase' }}>System Spend Volume</p>
            <h3 style={{ fontSize: '1.6rem', marginTop: '0.1rem' }}>{isPageLoading ? '...' : formatCurrency(totalSpentAll)}</h3>
          </div>
        </div>
      </div>

      {/* Tabs Switcher Control */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '2.0rem',
        gap: '0.5rem'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'overview' ? 'var(--color-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'overview' ? '2px solid var(--color-primary)' : '2px solid transparent',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            fontWeight: activeTab === 'overview' ? '600' : '400',
            fontSize: '0.95rem',
            transition: 'var(--transition-fast)'
          }}
        >
          System Overview
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'users' ? 'var(--color-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'users' ? '2px solid var(--color-primary)' : '2px solid transparent',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            fontWeight: activeTab === 'users' ? '600' : '400',
            fontSize: '0.95rem',
            transition: 'var(--transition-fast)'
          }}
        >
          Registered Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'expenses' ? 'var(--color-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'expenses' ? '2px solid var(--color-primary)' : '2px solid transparent',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            fontWeight: activeTab === 'expenses' ? '600' : '400',
            fontSize: '0.95rem',
            transition: 'var(--transition-fast)'
          }}
        >
          All Expenses ({expenses.length})
        </button>
      </div>

      {/* Tab Panels Contents */}
      <div>
        {isPageLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0', gap: '1rem' }}>
            <Loader size={36} className="spin" style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: 'var(--text-secondary)' }}>Synchronizing cloud records...</p>
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW PANEL */}
            {activeTab === 'overview' && (
              <div className="card slide-up" style={{ animationDelay: '0.1s' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>System Performance Summary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Users Enrolled:</span>
                    <span style={{ fontWeight: '600' }}>{users.length}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Expense Docs:</span>
                    <span style={{ fontWeight: '600' }}>{expenses.length}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Average Spend per Document:</span>
                    <span style={{ fontWeight: '600' }}>
                      {expenses.length > 0 ? formatCurrency(totalSpentAll / expenses.length) : formatCurrency(0)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Database Status:</span>
                    <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>Healthy (Connected)</span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. REGISTERED USERS PANEL */}
            {activeTab === 'users' && (
              <div className="card slide-up" style={{ padding: '1rem', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '1rem' }}>Name</th>
                      <th style={{ padding: '1rem' }}>Email</th>
                      <th style={{ padding: '1rem' }}>Role</th>
                      <th style={{ padding: '1rem' }}>Signup Date</th>
                      <th style={{ padding: '1rem' }}>User UID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition-fast)' }}>
                        <td style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-primary)' }}>{u.name}</td>
                        <td style={{ padding: '1rem' }}>{u.email}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            background: u.role === 'admin' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(99, 102, 241, 0.1)',
                            color: u.role === 'admin' ? 'var(--color-warning)' : 'var(--color-primary)',
                            padding: '0.25rem 0.6rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            textTransform: 'uppercase'
                          }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ padding: '1rem' }}>{formatDate(u.createdAt)}</td>
                        <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {u.uid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3. ALL EXPENSES PANEL */}
            {activeTab === 'expenses' && (
              <div className="card slide-up" style={{ padding: '1.5rem' }}>
                {expenses.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 0' }}>
                    No expenses found in database.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {expenses.map((expense) => {
                      const colorTheme = getCategoryColor(expense.category);
                      const creator = getUserProfile(expense.userId);
                      return (
                        <div
                          key={expense.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '1rem 1.25rem',
                            background: 'rgba(255, 255, 255, 0.01)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-md)'
                          }}
                        >
                          {/* Left Column: Author, Icon details */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                            <div style={{
                              background: colorTheme.bg,
                              color: colorTheme.text,
                              borderRadius: 'var(--radius-full)',
                              width: '40px',
                              height: '40px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}>
                              {getCategoryIcon(expense.category)}
                            </div>
                            <div>
                              <h4 style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{expense.title}</h4>
                              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                <span style={{ color: 'var(--color-primary)', fontWeight: '500' }}>{creator.name}</span>
                                <span>({creator.email})</span>
                                <span>•</span>
                                <Calendar size={12} />
                                <span>{expense.date}</span>
                                <span style={{
                                  background: colorTheme.bg,
                                  color: colorTheme.text,
                                  padding: '0.05rem 0.4rem',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '0.65rem',
                                  fontWeight: '600'
                                }}>
                                  {expense.category}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Column: Amount & Administrative Deletion control */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                              -{formatCurrency(expense.amount)}
                            </div>
                            <button
                              onClick={() => handleDeleteExpense(expense.id, expense.title)}
                              className="btn btn-secondary"
                              style={{ padding: '0.45rem', borderRadius: 'var(--radius-sm)' }}
                              title="ADMIN: Delete Expense"
                            >
                              <Trash2 size={16} style={{ color: 'var(--color-danger)' }} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

// Category icon helper
const getCategoryIcon = (category) => {
  switch (category) {
    case 'Food': return <Coffee size={18} />;
    case 'Rent/Mortgage': return <Home size={18} />;
    case 'Utilities': return <Droplet size={18} />;
    case 'Entertainment': return <Tv size={18} />;
    case 'Transportation': return <Car size={18} />;
    case 'Health/Medical': return <HeartPulse size={18} />;
    case 'Shopping': return <ShoppingBag size={18} />;
    case 'Education': return <BookOpen size={18} />;
    default: return <HelpCircle size={18} />;
  }
};

// Category styling colors
const getCategoryColor = (category) => {
  switch (category) {
    case 'Food': return { bg: 'rgba(245, 158, 11, 0.1)', text: 'var(--color-warning)' };
    case 'Rent/Mortgage': return { bg: 'rgba(239, 68, 68, 0.1)', text: 'var(--color-danger)' };
    case 'Utilities': return { bg: 'rgba(6, 182, 212, 0.1)', text: 'var(--color-info)' };
    case 'Entertainment': return { bg: 'rgba(139, 92, 246, 0.1)', text: '#8b5cf6' };
    case 'Transportation': return { bg: 'rgba(59, 130, 246, 0.1)', text: '#3b82f6' };
    case 'Health/Medical': return { bg: 'rgba(16, 185, 129, 0.1)', text: 'var(--color-success)' };
    case 'Shopping': return { bg: 'rgba(236, 72, 153, 0.1)', text: '#ec4899' };
    case 'Education': return { bg: 'rgba(20, 184, 166, 0.1)', text: '#14b8a6' };
    default: return { bg: 'rgba(148, 163, 184, 0.1)', text: 'var(--text-secondary)' };
  }
};
