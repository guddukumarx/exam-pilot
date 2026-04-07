// client/src/App.jsx
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // ✅ Import Toaster
import AppRoutes from './routes/AppRoutes';
import setupAxiosInterceptors from './utils/axiosInterceptor';

// Setup axios interceptors
setupAxiosInterceptors();

function App() {
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Set document title based on route
  useEffect(() => {
    const path = location.pathname;
    let title = 'ExamPilot - Online Exam Platform';

    if (path.includes('/admin')) {
      title = 'Admin Dashboard - ExamPilot';
    } else if (path.includes('/student')) {
      title = 'Student Dashboard - ExamPilot';
    } else if (path === '/login') {
      title = 'Login - ExamPilot';
    } else if (path === '/register') {
      title = 'Register - ExamPilot';
    } else if (path === '/about') {
      title = 'About Us - ExamPilot';
    }

    document.title = title;
  }, [location]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* ✅ Add Toaster component for notifications */}
      <Toaster 
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          // Default options
          duration: 4000,
          style: {
            background: '#1F2937',
            color: '#F9FAFB',
            padding: '12px 16px',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
          // Success toast options
          success: {
            duration: 3000,
            icon: '✅',
            style: {
              background: '#10B981',
            },
          },
          // Error toast options
          error: {
            duration: 4000,
            icon: '❌',
            style: {
              background: '#EF4444',
            },
          },
          // Loading toast options
          loading: {
            icon: '⏳',
          },
        }}
      />
      <AppRoutes />
    </div>
  );
}

export default App;