import { Link } from 'react-router-dom';
import { Package, Truck, Users, Warehouse } from 'lucide-react';
import { useAdminStats, useActiveShipments, useWarehousePackages } from '../../hooks/useAdmin';
import { StatCard, StatusBadge, PageLoader, Button } from '../../components/ui';
import { MasterShipmentStatus, type Package as PackageType } from '@cargo/shared';

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminStats();
  const { data: activeShipments } = useActiveShipments();
  const { data: warehousePackages } = useWarehousePackages();

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500">Overview of cargo operations</p>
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
          title="At Warehouse"
          value={stats?.warehousePackages || 0}
          icon={Warehouse}
          color="purple"
        />
        <StatCard
          title="Active Shipments"
          value={stats?.activeMasterShipments || 0}
          icon={Truck}
          color="amber"
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon={Users}
          color="green"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="card-body text-center">
            <p className="text-3xl font-bold text-primary-600">
              {stats?.packagesToday || 0}
            </p>
            <p className="text-sm text-gray-500">Packages Today</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body text-center">
            <p className="text-3xl font-bold text-amber-600">
              {stats?.packagesInTransit || 0}
            </p>
            <p className="text-sm text-gray-500">In Transit</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body text-center">
            <p className="text-3xl font-bold text-green-600">
              {stats?.shipmentsThisWeek || 0}
            </p>
            <p className="text-sm text-gray-500">Shipments This Week</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Shipments */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Active Shipments</h2>
            <Link to="/admin/shipments" className="text-sm text-primary-600 hover:text-primary-700">
              View all →
            </Link>
          </div>
          <div className="divide-y">
            {activeShipments?.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No active shipments</div>
            ) : (
              activeShipments?.slice(0, 5).map((shipment) => (
                <Link
                  key={shipment.id}
                  to={`/admin/shipments/${shipment.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-3">
                    <Truck className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium">{shipment.truckCode}</p>
                      <p className="text-sm text-gray-500">
                        {shipment.packageCount} packages
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    status={shipment.status as MasterShipmentStatus}
                    type="shipment"
                    size="sm"
                  />
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Warehouse Packages */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Warehouse Queue ({warehousePackages?.data?.length || 0})
            </h2>
            <Link to="/admin/packages?status=WAREHOUSE_RECEIVED">
              <Button size="sm" variant="secondary">
                Manage
              </Button>
            </Link>
          </div>
          <div className="divide-y">
            {warehousePackages?.data?.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No packages waiting</div>
            ) : (
              warehousePackages?.data?.slice(0, 5).map((pkg: PackageType) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between p-4"
                >
                  <div className="flex items-center space-x-3">
                    <Package className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-sm">{pkg.externalTrackingNumber}</p>
                      <p className="text-xs text-gray-500">{pkg.courier}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {pkg.warehouseReceivedAt && 
                      new Date(pkg.warehouseReceivedAt).toLocaleDateString()
                    }
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="card-body flex flex-wrap gap-4">
          <Link to="/admin/shipments/new">
            <Button leftIcon={<Truck className="w-4 h-4" />}>
              Create Shipment
            </Button>
          </Link>
          <Link to="/admin/packages?status=WAREHOUSE_RECEIVED">
            <Button variant="secondary" leftIcon={<Package className="w-4 h-4" />}>
              Manage Warehouse
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
