import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, onSnapshot, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
  DollarSign, Tag, Calendar, Plus, Wallet, AlertCircle, 
  Coffee, Home, Droplet, Tv, Car, HeartPulse, ShoppingBag, 
  BookOpen, HelpCircle, Edit2, Trash2 
} from 'lucide-react';

/**
 * Dashboard Component
 * 
 * Demonstrates:
 * - useEffect: for establishing a real-time database listener when the component mounts.
 * - Firestore Queries: filtering data using where() and sorting using orderBy().
 * - Real-time Listeners (onSnapshot): listening to changes in the database and updating state immediately.
 */
function Dashboard() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Statistics states computed from fetched expenses
  const [totalSpent, setTotalSpent] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  /**
   * Delete Expense Handler (Detailed in Step 10)
   */
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteDoc(doc(db, 'expenses', id));
      } catch (err) {
        console.error("Error deleting expense:", err);
        alert('Failed to delete expense.');
      }
    }
  };

  /**
   * Listen for expenses data changes in real-time
   */
  useEffect(() => {
    if (!user) return;

    // 1. Reference the "expenses" collection
    const expensesRef = collection(db, 'expenses');

    // 2. Build a query to fetch only this user's expenses, sorted by date (newest first)
    const q = query(
      expensesRef,
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    // 3. Set up the real-time listener (onSnapshot)
    // This callback function runs every time the data inside the expenses collection changes.
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const expensesList = [];
      let tempTotalSpent = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        expensesList.push({
          id: doc.id,
          ...data
        });
        
        // Accumulate total spent amount (cast amount to number just in case)
        tempTotalSpent += Number(data.amount || 0);
      });

      // Update states with the fetched data and calculated statistics
      setExpenses(expensesList);
      setTotalSpent(tempTotalSpent);
      setTotalCount(expensesList.length);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching expenses: ", error);
      setLoading(false);
    });

    // 4. Return the unsubscribe function so React cleans up the listener when the page unmounts
    return unsubscribe;
  }, [user]);

  // Utility to format number into local currency style (LKR Rs.)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR'
    }).format(value);
  };

  return (
    <div className="fade-in" style={{ paddingBottom: '2rem' }}>
      
      {/* 1. Welcome Banner */}
      <div className="card" style={{
        marginBottom: '2rem',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.25)'
      }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>
          Welcome back, <span className="text-gradient">{user?.name}</span>! 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Here is your financial status overview. Keep your budgets on track!
        </p>
      </div>

      {/* 2. Statistical Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        {/* Total Spent Stat Card */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Wallet size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '500', textTransform: 'uppercase' }}>
              Total Spent
            </p>
            <h3 style={{ fontSize: '1.8rem', marginTop: '0.2rem' }}>
              {loading ? '...' : formatCurrency(totalSpent)}
            </h3>
          </div>
        </div>

        {/* Total Transactions Stat Card */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            color: 'var(--color-info)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Tag size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '500', textTransform: 'uppercase' }}>
              Total Expenses
            </p>
            <h3 style={{ fontSize: '1.8rem', marginTop: '0.2rem' }}>
              {loading ? '...' : totalCount}
            </h3>
          </div>
        </div>
      </div>

      {/* 3. Expenses Section Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2>Recent Transactions</h2>
        <Link to="/add-expense" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', gap: '0.3rem' }}>
          <Plus size={16} />
          Add Expense
        </Link>
      </div>

      {/* 4. Expenses List Container */}
      <div className="card" style={{ padding: '1.5rem' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 0' }}>
            Loading expenses...
          </p>
        ) : expenses.length === 0 ? (
          /* Empty State View */
          <div style={{
            textAlign: 'center',
            padding: '3rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <AlertCircle size={40} style={{ color: 'var(--text-secondary)' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              No expenses recorded yet. Let's add your first one!
            </p>
            <Link to="/add-expense" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Create First Expense
            </Link>
          </div>
        ) : (
          /* Standard List View (Step 8 - Real-time Expenses List) */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {expenses.map((expense) => {
              const colorTheme = getCategoryColor(expense.category);
              return (
                <div 
                  key={expense.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    background: 'rgba(255, 255, 255, 0.01)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    transition: 'var(--transition-normal)'
                  }}
                >
                  {/* Left Column: Icon & Description details */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      background: colorTheme.bg,
                      color: colorTheme.text,
                      borderRadius: 'var(--radius-full)',
                      width: '40px',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `1px solid ${colorTheme.bg}`
                    }}>
                      {getCategoryIcon(expense.category)}
                    </div>
                    <div>
                      <h4 style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                        {expense.title}
                      </h4>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.4rem', 
                        fontSize: '0.8rem', 
                        color: 'var(--text-muted)', 
                        marginTop: '0.2rem' 
                      }}>
                        <Calendar size={12} />
                        <span>{expense.date}</span>
                        <span style={{
                          background: colorTheme.bg,
                          color: colorTheme.text,
                          padding: '0.1rem 0.5rem',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.7rem',
                          fontWeight: '600',
                          marginLeft: '0.4rem'
                        }}>
                          {expense.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Amount & Action buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                      -{formatCurrency(expense.amount)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link 
                        to={`/edit-expense/${expense.id}`} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.45rem', borderRadius: 'var(--radius-sm)' }}
                        title="Edit Expense"
                      >
                        <Edit2 size={16} style={{ color: 'var(--color-primary)' }} />
                      </Link>
                      <button 
                        onClick={() => handleDelete(expense.id)}
                        className="btn btn-secondary" 
                        style={{ padding: '0.45rem', borderRadius: 'var(--radius-sm)' }}
                        title="Delete Expense"
                      >
                        <Trash2 size={16} style={{ color: 'var(--color-danger)' }} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;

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

// Category theme styling helper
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
