import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import LegalConsentModal from './components/LegalConsentModal';
import './index.css';
import './i18n/config';

// Lazy load pages
const TenantHome = lazy(() => import('./pages/Tenant/Home.tsx'));
const PropertyDetail = lazy(() => import('./pages/Tenant/PropertyDetail.tsx'));
const Favorites = lazy(() => import('./pages/Tenant/Favorites.tsx'));
const Compare = lazy(() => import('./pages/Tenant/Compare.tsx'));
const TenantInbox = lazy(() => import('./pages/Tenant/Inbox.tsx'));
const Notifications = lazy(() => import('./pages/Tenant/Notifications.tsx'));
const TenantSettings = lazy(() => import('./pages/Tenant/Settings.tsx'));
const TenantLayout = lazy(() => import('./pages/Tenant/components/TenantLayout.tsx'));
const Login = lazy(() => import('./pages/Login.tsx'));
const Register = lazy(() => import('./pages/Register.tsx'));
const LanguageSelect = lazy(() => import('./pages/LanguageSelect.tsx'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard.tsx'));
const OwnerDashboard = lazy(() => import('./pages/Owner/Dashboard.tsx'));
const AddProperty = lazy(() => import('./pages/Owner/AddProperty.tsx'));
const OwnerInbox = lazy(() => import('./pages/Owner/Inbox.tsx'));

const LanguageRedirect = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const hasLanguage = localStorage.getItem('i18nextLng');
    if (!hasLanguage && window.location.pathname === '/') {
      navigate('/welcome');
    }
  }, [navigate]);
  return null;
};

const AppContent = () => {
  const { mustAcceptTerms, setMustAcceptTerms } = useAuth();

  return (
    <>
      <LanguageRedirect />
      <Toaster position="top-center" />
      <LegalConsentModal
        isOpen={mustAcceptTerms}
        onAccept={() => setMustAcceptTerms(false)}
      />
      <Suspense fallback={<div className="flex items-center justify-center h-screen bg-slate-50 text-slate-500 text-sm font-medium">Loading Vadagai Veedu...</div>}>
        <Routes>
          {/* Public Routes */}
          {/* Tenant Routes with Dashboard Layout */}
          <Route path="/" element={<TenantLayout><TenantHome /></TenantLayout>} />
          <Route path="/property/:id" element={<TenantLayout><PropertyDetail /></TenantLayout>} />
          <Route path="/favorites" element={<TenantLayout><Favorites /></TenantLayout>} />
          <Route path="/compare" element={<TenantLayout><Compare /></TenantLayout>} />
          <Route path="/inbox" element={<TenantLayout><TenantInbox /></TenantLayout>} />
          <Route path="/notifications" element={<TenantLayout><Notifications /></TenantLayout>} />
          <Route path="/settings" element={<TenantLayout><TenantSettings /></TenantLayout>} />
          <Route path="/welcome" element={<LanguageSelect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Owner Routes */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/add"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <AddProperty />
              </ProtectedRoute>
            }
          />

          <Route
            path="/owner/inbox"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <OwnerInbox />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
};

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
