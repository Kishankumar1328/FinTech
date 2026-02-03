import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import UploadData from './pages/UploadData';
import FinancialHealth from './pages/FinancialHealth';
import CashFlow from './pages/CashFlow';
import Expenses from './pages/Expenses';
import Benchmark from './pages/Benchmark';
import Forecasting from './pages/Forecasting';
import Recommendations from './pages/Recommendations';
import Reports from './pages/Reports';
import Compliance from './pages/Compliance';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // Or a global loader
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-slate-930 text-slate-200 selection:bg-brand-blue/30 overflow-hidden relative font-sans">
      {/* Ambient Background System */}
      <div className="bg-ambient">
        <div className="ambient-glow-1" />
        <div className="ambient-glow-2" />
        <div className="ambient-glow-3" />
      </div>

      {user && (
        <Sidebar
          isOpen={sidebarOpen}
          toggle={() => setSidebarOpen(!sidebarOpen)}
          isCollapsed={isCollapsed}
          setCollapsed={setCollapsed}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-500 ease-in-out">
        {user && <Header />}

        <main className="flex-1 overflow-y-auto custom-scrollbar relative page-fade-in">
          <div className={user ? "max-w-[1600px] mx-auto p-6 md:p-10 relative transition-all duration-500" : "h-full w-full"}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Workspace Routes */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/upload" element={<ProtectedRoute><UploadData /></ProtectedRoute>} />
              <Route path="/health" element={<ProtectedRoute><FinancialHealth /></ProtectedRoute>} />
              <Route path="/cashflow" element={<ProtectedRoute><CashFlow /></ProtectedRoute>} />
              <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
              <Route path="/benchmark" element={<ProtectedRoute><Benchmark /></ProtectedRoute>} />
              <Route path="/forecasting" element={<ProtectedRoute><Forecasting /></ProtectedRoute>} />
              <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/compliance" element={<ProtectedRoute><Compliance /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
