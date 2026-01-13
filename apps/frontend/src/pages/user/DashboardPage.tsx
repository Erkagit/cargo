import { Link } from 'react-router-dom';
import { Package, Truck, Clock, CheckCircle, Plus } from 'lucide-react';
import { useDashboardStats, usePackages } from '../../hooks/usePackages';
import { StatCard, StatusBadge, PageLoader, Button } from '../../components/ui';
import { useAuthStore } from '../../stores/auth.store';
import { PackageStatus } from '@cargo/shared';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: packagesData, isLoading: packagesLoading } = usePackages(1, 5);

  if (statsLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-500">Here's what's happening with your packages.</p>
        </div>
        <Link to="/packages/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Add Package
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Packages"
          value={stats?.totalPackages || 0}
          icon={Package}
          color="blue"
        />
        <StatCard
          title="In Transit"
          value={stats?.packagesInTransit || 0}
          icon={Truck}
          color="amber"
        />
        <StatCard
          title="Ready for Pickup"
          value={stats?.pendingPickup || 0}
          icon={Clock}
          color="green"
        />
        <StatCard
          title="Delivered"
          value={stats?.packagesDelivered || 0}
          icon={CheckCircle}
          color="purple"
        />
      </div>

      {/* Recent Packages */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Packages</h2>
          <Link to="/packages" className="text-sm text-primary-600 hover:text-primary-700">
            View all →
          </Link>
        </div>
        <div className="divide-y">
          {packagesLoading ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : packagesData?.data?.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">No packages yet</p>
              <Link to="/packages/new">
                <Button size="sm">Add your first package</Button>
              </Link>
            </div>
          ) : (
            packagesData?.data?.map((pkg) => (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {pkg.externalTrackingNumber}
                    </p>
                    <p className="text-sm text-gray-500">{pkg.courier}</p>
                  </div>
                </div>
                <StatusBadge status={pkg.status as PackageStatus} size="sm" />
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-gray-900 mb-2">📦 How it works</h3>
            <ol className="text-sm text-gray-600 space-y-2">
              <li>1. Order from Taobao, 1688, or Tmall</li>
              <li>2. Add your tracking number here</li>
              <li>3. We receive it at our China warehouse</li>
              <li>4. We consolidate and ship to Mongolia</li>
              <li>5. Pick up at our Ulaanbaatar location</li>
            </ol>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-gray-900 mb-2">🚚 Active Shipments</h3>
            {stats?.activeMasterShipments ? (
              <p className="text-3xl font-bold text-primary-600">
                {stats.activeMasterShipments}
              </p>
            ) : (
              <p className="text-gray-500 text-sm">No active shipments</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Trucks currently en route to Mongolia
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
