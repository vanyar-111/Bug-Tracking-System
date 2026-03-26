import { createBrowserRouter, Navigate } from 'react-router';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ReportBug } from './pages/ReportBug';
import { AllBugs } from './pages/AllBugs';
import { BugDetail } from './pages/BugDetail';
import { useAuth } from './context/AuthContext';

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    )
  },
  {
    path: '/bugs',
    element: (
      <ProtectedRoute>
        <AllBugs />
      </ProtectedRoute>
    )
  },
  {
    path: '/bugs/:id',
    element: (
      <ProtectedRoute>
        <BugDetail />
      </ProtectedRoute>
    )
  },
  {
    path: '/report',
    element: (
      <ProtectedRoute>
        <ReportBug />
      </ProtectedRoute>
    )
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);
