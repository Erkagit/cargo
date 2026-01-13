import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Plus } from 'lucide-react';
import { useAdminShipments } from '../../hooks/useAdmin';
import { StatusBadge, PageLoader, Button, EmptyState } from '../../components/ui';
import { MasterShipmentStatus, MASTER_SHIPMENT_STATUS_LABELS, ROUTE_LABELS, ShippingRoute, type MasterShipmentWithPackages } from '@cargo/shared';

export default function AdminShipmentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<MasterShipmentStatus | ''>('');

  const { data, isLoading } = useAdminShipments(page, 20, {
    status: statusFilter || undefined,
  });

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...Object.entries(MASTER_SHIPMENT_STATUS_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Master Shipments</h1>
          <p className="text-gray-500">Manage truck shipments and package consolidation</p>
        </div>
        <Link to="/admin/shipments/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Create Shipment
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as MasterShipmentStatus | '');
            setPage(1);
          }}
          className="input w-full sm:w-48"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Shipments Grid */}
      {data?.data?.length === 0 ? (
        <EmptyState
          title="No shipments found"
          description="Create your first master shipment to start consolidating packages"
          icon={<Truck className="w-8 h-8 text-gray-400" />}
          action={
            <Link to="/admin/shipments/new">
              <Button>Create Shipment</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data?.map((shipment: MasterShipmentWithPackages) => (
            <Link
              key={shipment.id}
              to={`/admin/shipments/${shipment.id}`}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="card-body">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Truck className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{shipment.truckCode}</h3>
                      <p className="text-sm text-gray-500">
                        {ROUTE_LABELS[shipment.route as ShippingRoute]}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <StatusBadge
                    status={shipment.status as MasterShipmentStatus}
                    type="shipment"
                    size="sm"
                  />
                  <span className="text-sm text-gray-500">
                    {shipment.packageCount || 0} packages
                  </span>
                </div>

                {shipment.driverName && (
                  <div className="mt-3 pt-3 border-t text-sm text-gray-500">
                    Driver: {shipment.driverName}
                  </div>
                )}

                {shipment.estimatedArrival && (
                  <div className="mt-1 text-xs text-gray-400">
                    ETA: {new Date(shipment.estimatedArrival).toLocaleDateString()}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {page} of {data.pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page === data.pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
