import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, Heading, DollarSign, Tag, Calendar, Loader, PlusCircle } from 'lucide-react';

/**
 * AddExpense Component
 * 
 * Demonstrates:
 * - Controlled Inputs: syncing form inputs with React state.
 * - Form Validation: checking logic (e.g. positive amounts) before writing to the database.
 * - Firestore Writing: using addDoc() to insert a new document with an auto-generated ID.
 */
function AddExpense() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Helper to get today's date formatted as YYYY-MM-DD
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 1. Local form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food'); // Default category option
  const [date, setDate] = useState(getTodayDate());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Available categories list
  const categories = [
    'Food',
    'Rent/Mortgage',
    'Utilities',
    'Entertainment',
    'Transportation',
    'Health/Medical',
    'Shopping',
    'Education',
    'Others'
  ];

  /**
   * Submit Expense Handler
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Form input validation rules
    if (!title.trim()) {
      return setError('Please enter a description title.');
    }
    if (!amount || parseFloat(amount) <= 0) {
      return setError('Amount must be a positive number greater than zero.');
    }
    if (!date) {
      return setError('Please select a date.');
    }

    try {
      setLoading(true);

      // 1. Reference the "expenses" Firestore collection
      const expensesRef = collection(db, 'expenses');

      // 2. Format the new expense document data
      const newExpense = {
        userId: user.uid,              // Links this record to the current user
        title: title.trim(),
        amount: parseFloat(amount),    // Convert string input to Float number for calculations
        category,
        date,                          // String formatted YYYY-MM-DD
        createdAt: new Date().toISOString() // Save timestamp when created
      };

      // 3. Write document to Firestore (addDoc generates a random document ID automatically)
      await addDoc(expensesRef, newExpense);

      // 4. On success, navigate back to the User Dashboard
      navigate('/');
    } catch (err) {
      console.error("Error creating expense document:", err);
      setError('Failed to record expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '2rem' }}>
      
      {/* Back button */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="card slide-up">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <PlusCircle size={26} style={{ color: 'var(--color-primary)' }} />
          <h2 style={{ fontSize: '1.5rem' }}>Add New Expense</h2>
        </div>

        {/* Error alert banner */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--color-danger)',
            color: 'var(--color-danger)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.9rem',
            marginBottom: '1.5rem'
          }}>
            {error}
          </div>
        )}

        {/* Expense Creation Form */}
        <form onSubmit={handleSubmit}>
          
          {/* Title input */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">Title / Description</label>
            <div style={{ position: 'relative' }}>
              <Heading size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="title"
                type="text"
                className="form-control"
                placeholder="e.g. Groceries, Dinner, Electricity"
                style={{ paddingLeft: '2.5rem', width: '100%' }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Amount and Category Side-by-Side Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* Amount input */}
            <div className="form-group">
              <label className="form-label" htmlFor="amount">Amount (LKR)</label>
              <div style={{ position: 'relative' }}>
                <DollarSign size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }} />
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  placeholder="0.00"
                  style={{ paddingLeft: '2.5rem', width: '100%' }}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Category selection */}
            <div className="form-group">
              <label className="form-label" htmlFor="category">Category</label>
              <div style={{ position: 'relative' }}>
                <Tag size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none'
                }} />
                <select
                  id="category"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem', width: '100%', appearance: 'none', backgroundPosition: 'right 12px center' }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Date Picker input */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="date">Transaction Date</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none'
              }} />
              <input
                id="date"
                type="date"
                className="form-control"
                style={{ paddingLeft: '2.5rem', width: '100%' }}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Submit Action buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
              disabled={loading}
              style={{ flex: '1' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ flex: '1', display: 'flex', justifyContent: 'center' }}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                  Saving...
                </>
              ) : (
                'Add Expense'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddExpense;
