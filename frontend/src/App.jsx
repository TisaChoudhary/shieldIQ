import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page Imports
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Returns from './pages/Returns';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';

// Protected Route Wrapper Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Layout Wrapper for Dashboard Portal
const PortalLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleMobileSidebar = () => setMobileSidebarOpen(!mobileSidebarOpen);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      {/* Mobile Sidebar overlay */}
      {mobileSidebarOpen && (
        <div 
          onClick={toggleMobileSidebar}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
          >
            {/* Cloned Sidebar menu inside slideout */}
            <Sidebar isOpen={true} toggleSidebar={toggleMobileSidebar} />
          </div>
        </div>
      )}

      {/* Main Content Layout Panel */}
      <div className={`transition-all duration-300 min-h-screen flex flex-col
        ${sidebarOpen ? 'md:pl-64' : 'md:pl-20'}
      `}>
        {/* Header Navbar */}
        <Navbar title={title} toggleMobileSidebar={toggleMobileSidebar} />

        {/* Scrollable Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public SaaS Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Dashboard Portal Pages */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <PortalLayout title="Analytics Dashboard">
                <Dashboard />
              </PortalLayout>
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <PortalLayout title="Logistics Orders">
                <Orders />
              </PortalLayout>
            </ProtectedRoute>
          } />
          <Route path="/returns" element={
            <ProtectedRoute>
              <PortalLayout title="Processed Returns">
                <Returns />
              </PortalLayout>
            </ProtectedRoute>
          } />
          <Route path="/alerts" element={
            <ProtectedRoute>
              <PortalLayout title="Return Fraud Alerts">
                <Alerts />
              </PortalLayout>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <PortalLayout title="Account Settings">
                <Profile />
              </PortalLayout>
            </ProtectedRoute>
          } />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;
