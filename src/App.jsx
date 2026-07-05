import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

/**
 * Main Application Component
 * 
 * Configures global wrapper layers:
 * 1. BrowserRouter: Supplies routing contexts to all sub-components.
 * 2. AuthProvider: Injects global authentication state (login/logout functions & roles).
 * 3. Navbar: Shows navigation tabs when user is logged in.
 * 4. AppRoutes: Dictates what page component is loaded depending on browser URL.
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* The Navbar will automatically hide itself if the user is logged out */}
        <Navbar />
        
        {/* Main Content Layout Wrapper */}
        <div className="container">
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
