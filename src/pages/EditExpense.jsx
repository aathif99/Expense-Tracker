import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, Heading, DollarSign, Tag, Calendar, Loader, Edit } from 'lucide-react';

/**
 * EditExpense Component
 * 
 * Demonstrates:
 * - useParams: accessing parameters from the URL path (specifically, the expense document ID).
 * - Firestore Reading (Single Doc): fetching details of a specific document using getDoc().
 * - Firestore Updating: modifying document fields using updateDoc().
 */
function EditExpense() {
  const { user } = useAuth();
  const { id } = useParams(); // Retrieves the expense document ID from the browser path "/edit-expense/:id"
  const navigate = useNavigate();

  // 1. Form state variables
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState('');
  const [fetching, setFetching] = useState(true); // Loading state for retrieving the document details
  const [loading, setLoading] = useState(false);  // Loading state for submitting changes
  const [error, setError] = useState('');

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
   * Fetch current expense details on component mount
   */
  useEffect(() => {
    const fetchExpense = async () => {
      try {
        setFetching(true);
        // 1. Reference the specific expense document in Firestore
        const docRef = doc(db, 'expenses', id);
        
        // 2. Fetch the document snapshot
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();

          // 3. Security Check: verify that the expense belongs to the logged-in user
          if (data.userId !== user.uid) {
            setError('Unauthorized access to this expense.');
            setFetching(false);
            return;
          }

          // 4. Populate form states
          setTitle(data.title);
          setAmount(data.amount.toString());
          setCategory(data.category);
          setDate(data.date);
        } else {
          setError('Expense record not found.');
        }
      } catch (err) {
        console.error("Error fetching expense:", err);
        setError('Failed to load expense details.');
      } finally {
        setFetching(false);
      }
    };

    fetchExpense();
  }, [id, user]);

  /**
   * Submit Changes Handler (Update Operation)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Field validations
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

      // 1. Reference the document path
      const docRef = doc(db, 'expenses', id);

      // 2. Write update parameters to database
      await updateDoc(docRef, {
        title: title.trim(),
        amount: parseFloat(amount), // Convert string input back to Float
        category,
        date,
        updatedAt: new Date().toISOString() // Track modification timestamp
      });

      // 3. Return back to dashboard upon success
      navigate('/');
    } catch (err) {
      console.error("Error updating expense:", err);
      setError('Failed to update expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '2rem' }}>
      
      {/* Back navigation */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="card slide-up">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <Edit size={26} style={{ color: 'var(--color-primary)' }} />
          <h2 style={{ fontSize: '1.5rem' }}>Edit Expense</h2>
        </div>

        {/* Loading screen for initial fetch */}
        {fetching ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem 0' }}>
            <Loader size={36} className="spin" style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
            <p style={{ color: 'var(--text-secondary)' }}>Loading transaction details...</p>
          </div>
        ) : (
          <>
            {/* Error alerts */}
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

            {/* Render form only if document fetch was successful and no unauthorized locks exist */}
            {!error && (
              <form onSubmit={handleSubmit}>
                
                {/* Description Title */}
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
                      style={{ paddingLeft: '2.5rem', width: '100%' }}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Amount and Category Fields Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  
                  {/* Amount Field */}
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
                        style={{ paddingLeft: '2.5rem', width: '100%' }}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Category dropdown Selection */}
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
                        style={{ paddingLeft: '2.5rem', width: '100%', appearance: 'none' }}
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

                {/* Date Input */}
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

                {/* Submission Action Buttons */}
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
                        Saving Changes...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>

              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default EditExpense;
