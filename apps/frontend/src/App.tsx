import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/auth.store';
import { PageLoader, ErrorBoundary } from './components/ui';

// Layouts
const UserLayout = lazy(() => import('./layouts/UserLayout'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AuthLayout = lazy(() => import('./layouts/AuthLayout'));

// Landing page
const LandingPage = lazy(() => import('./pages/LandingPage'));

// Auth pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

// User pages
const DashboardPage = lazy(() => import('./pages/user/DashboardPage'));
const PackagesPage = lazy(() => import('./pages/user/PackagesPage'));
const PackageDetailPage = lazy(() => import('./pages/user/PackageDetailPage'));
const AddPackagePage = lazy(() => import('./pages/user/AddPackagePage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));

// Admin pages
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminPackagesPage = lazy(() => import('./pages/admin/AdminPackagesPage'));
const AdminShipmentsPage = lazy(() => import('./pages/admin/AdminShipmentsPage'));
const ShipmentDetailPage = lazy(() => import('./pages/admin/ShipmentDetailPage'));
const CreateShipmentPage = lazy(() => import('./pages/admin/CreateShipmentPage'));
const AdminAnnouncementsPage = lazy(() => import('./pages/admin/AdminAnnouncementsPage'));

// Guards
import { ProtectedRoute, AdminRoute } from './components/auth/RouteGuards';

function App() {
  const { isAuthenticated } = useAuthStore();
  
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Landing page - public */}
            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
            
            {/* Auth routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* User routes */}
            <Route element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/new" element={<AddPackagePage />} />
              <Route path="/packages/:id" element={<PackageDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Admin routes */}
            <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/packages" element={<AdminPackagesPage />} />
              <Route path="/admin/shipments" element={<AdminShipmentsPage />} />
              <Route path="/admin/shipments/new" element={<CreateShipmentPage />} />
              <Route path="/admin/shipments/:id" element={<ShipmentDetailPage />} />
              <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
