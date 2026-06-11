import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { InvoiceProvider } from './context/InvoiceContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Account from './pages/Account';

function AppContent() {
  const { user, loading, isRecovering } = useAuth();
  const [currentPage, setCurrentPage] = useState('login');

  // Simple Router & Authenticated Route guard
  useEffect(() => {
    if (isRecovering) {
      setCurrentPage('reset-password');
      return;
    }

    if (!loading) {
      if (user) {
        // Redirect to dashboard if logged in and trying to access auth pages
        if (
          currentPage === 'login' || 
          currentPage === 'register' || 
          currentPage === 'forgot-password' || 
          currentPage === 'reset-password'
        ) {
          setCurrentPage('dashboard');
        }
      } else {
        // Redirect to login if not logged in and trying to access authenticated pages
        if (
          currentPage !== 'login' && 
          currentPage !== 'register' && 
          currentPage !== 'forgot-password' && 
          currentPage !== 'reset-password'
        ) {
          setCurrentPage('login');
        }
      }
    }
  }, [user, loading, isRecovering, currentPage]);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Memuat aplikasi...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login onNavigate={setCurrentPage} />;
      case 'register':
        return <Register onNavigate={setCurrentPage} />;
      case 'forgot-password':
        return <ForgotPassword onNavigate={setCurrentPage} />;
      case 'reset-password':
        return <ResetPassword onNavigate={setCurrentPage} />;
      case 'dashboard':
        return <Dashboard />;
      case 'history':
        return <History onNavigate={setCurrentPage} />;
      case 'account':
        return <Account />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <InvoiceProvider>
          <AppContent />
        </InvoiceProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
