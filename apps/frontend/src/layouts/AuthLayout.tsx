import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { UserRole } from '@cargo/shared';
import { Truck } from 'lucide-react';

export default function AuthLayout() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated) {
    if (user?.role === UserRole.ADMIN || user?.role === UserRole.SUPER_ADMIN) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700">
      {/* Header */}
      <nav className="bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <Truck className="w-8 h-8 text-white" />
              <span className="text-xl font-bold text-white">Cargo Platform</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex items-center justify-center p-4 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">🚚 Cargo Platform</h1>
            <p className="text-primary-200 mt-2">China → Mongolia Logistics</p>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
