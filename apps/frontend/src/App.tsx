import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/auth.store';

// Layouts
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';
import AuthLayout from './layouts/AuthLayout';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// User pages
import DashboardPage from './pages/user/DashboardPage';
import PackagesPage from './pages/user/PackagesPage';
import PackageDetailPage from './pages/user/PackageDetailPage';
import AddPackagePage from './pages/user/AddPackagePage';
import ProfilePage from './pages/user/ProfilePage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminPackagesPage from './pages/admin/AdminPackagesPage';
import AdminShipmentsPage from './pages/admin/AdminShipmentsPage';
import ShipmentDetailPage from './pages/admin/ShipmentDetailPage';
import CreateShipmentPage from './pages/admin/CreateShipmentPage';

// Guards
import { ProtectedRoute, AdminRoute } from './components/auth/RouteGuards';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* User routes */}
        <Route element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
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
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
