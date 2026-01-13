import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft,
  Truck,
  Package,
  Calendar,
  Phone,
  User,
  MapPin,
  Plus,
  X,
  Search,
} from 'lucide-react';
import { useShipmentDetail, useUpdateShipmentStatus, useAssignPackages, useWarehousePackages } from '../../hooks/useAdmin';
import { Button, StatusBadge, PageLoader, EmptyState } from '../../components/ui';
import {
  MasterShipmentStatus,
  MASTER_SHIPMENT_STATUS_LABELS,
  MASTER_SHIPMENT_STATUS_ORDER,
  ROUTE_LABELS,
  ShippingRoute,
  type Package as PackageType,
} from '@cargo/shared';

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: shipment, isLoading } = useShipmentDetail(id!);
  const updateStatus = useUpdateShipmentStatus();
  const assignPackages = useAssignPackages();
  const { data: warehouseData } = useWarehousePackages();

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAddPackagesModal, setShowAddPackagesModal] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleStatusUpdate = async (newStatus: MasterShipmentStatus) => {
    try {
      await updateStatus.mutateAsync({ id: id!, status: newStatus });
      toast.success('Shipment status updated');
      setShowStatusModal(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleAddPackages = async () => {
    if (selectedPackages.length === 0) {
      toast.error('Please select at least one package');
      return;
    }
    try {
      await assignPackages.mutateAsync({ id: id!, packageIds: selectedPackages });
      toast.success(`${selectedPackages.length} packages added to shipment`);
      setShowAddPackagesModal(false);
      setSelectedPackages([]);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add packages');
    }
  };

  const filteredWarehousePackages = warehouseData?.data?.filter(
    (pkg) =>
      pkg.externalTrackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <PageLoader />;

  if (!shipment) {
    return (
      <EmptyState
        title="Shipment not found"
        description="The shipment you're looking for doesn't exist"
        action={
          <Link to="/admin/shipments">
            <Button>Back to Shipments</Button>
          </Link>
        }
      />
    );
  }

  const currentStatusIndex = MASTER_SHIPMENT_STATUS_ORDER.indexOf(
    shipment.status as MasterShipmentStatus
  );
  const availableStatuses = MASTER_SHIPMENT_STATUS_ORDER.slice(currentStatusIndex);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/shipments')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{shipment.truckCode}</h1>
              <StatusBadge
                status={shipment.status as MasterShipmentStatus}
                type="shipment"
              />
            </div>
            <p className="text-gray-500">
              {ROUTE_LABELS[shipment.route as ShippingRoute]}
            </p>
          </div>
        </div>
        <Button onClick={() => setShowStatusModal(true)}>
          Update Status
        </Button>
      </div>

      {/* Status Timeline */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-semibold text-gray-900 mb-4">Shipment Progress</h2>
          <div className="flex items-center justify-between">
            {MASTER_SHIPMENT_STATUS_ORDER.map((status, index) => {
              const isCompleted = index <= currentStatusIndex;
              const isCurrent = status === shipment.status;
              return (
                <div key={status} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        isCompleted
                          ? 'bg-cargo-600 text-white'
                          : 'bg-gray-200 text-gray-500'
                      } ${isCurrent ? 'ring-2 ring-cargo-300' : ''}`}
                    >
                      {index + 1}
                    </div>
                    <span className={`mt-2 text-xs text-center max-w-[80px] ${
                      isCompleted ? 'text-gray-900' : 'text-gray-400'
                    }`}>
                      {MASTER_SHIPMENT_STATUS_LABELS[status]}
                    </span>
                  </div>
                  {index < MASTER_SHIPMENT_STATUS_ORDER.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        index < currentStatusIndex ? 'bg-cargo-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipment Info */}
        <div className="card">
          <div className="card-body">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-gray-600" />
              Shipment Information
            </h2>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-gray-500">Truck Code</dt>
                <dd className="font-medium">{shipment.truckCode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Route</dt>
                <dd className="font-medium">{ROUTE_LABELS[shipment.route as ShippingRoute]}</dd>
              </div>
              {shipment.driverName && (
                <div className="flex justify-between">
                  <dt className="text-gray-500 flex items-center gap-1">
                    <User className="w-4 h-4" /> Driver
                  </dt>
                  <dd className="font-medium">{shipment.driverName}</dd>
                </div>
              )}
              {shipment.driverPhone && (
                <div className="flex justify-between">
                  <dt className="text-gray-500 flex items-center gap-1">
                    <Phone className="w-4 h-4" /> Phone
                  </dt>
                  <dd className="font-medium">{shipment.driverPhone}</dd>
                </div>
              )}
              {shipment.estimatedArrival && (
                <div className="flex justify-between">
                  <dt className="text-gray-500 flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> ETA
                  </dt>
                  <dd className="font-medium">
                    {new Date(shipment.estimatedArrival).toLocaleDateString()}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-500">Created</dt>
                <dd className="font-medium">
                  {new Date(shipment.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
            {shipment.notes && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-500">Notes</p>
                <p className="text-gray-700">{shipment.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="card">
          <div className="card-body">
            <h2 className="font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <Package className="w-6 h-6 mx-auto text-cargo-600 mb-2" />
                <p className="text-2xl font-bold">{shipment.packages?.length || 0}</p>
                <p className="text-sm text-gray-500">Packages</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <MapPin className="w-6 h-6 mx-auto text-cargo-600 mb-2" />
                <p className="text-2xl font-bold">
                  {shipment.packages?.reduce((sum: number, pkg: any) => sum + (pkg.weight || 0), 0).toFixed(1)}
                </p>
                <p className="text-sm text-gray-500">Total kg</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Packages List */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-gray-600" />
              Packages ({shipment.packages?.length || 0})
            </h2>
            {shipment.status === MasterShipmentStatus.CREATED && (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setShowAddPackagesModal(true)}
              >
                Add Packages
              </Button>
            )}
          </div>

          {shipment.packages?.length === 0 ? (
            <EmptyState
              title="No packages assigned"
              description="Add packages from the warehouse to this shipment"
              icon={<Package className="w-8 h-8 text-gray-400" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-gray-600">
                      Tracking Number
                    </th>
                    <th className="text-left p-3 text-sm font-medium text-gray-600">
                      Description
                    </th>
                    <th className="text-left p-3 text-sm font-medium text-gray-600">
                      Weight
                    </th>
                    <th className="text-left p-3 text-sm font-medium text-gray-600">
                      Owner
                    </th>
                    <th className="text-left p-3 text-sm font-medium text-gray-600">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {shipment.packages?.map((pkg: any) => (
                    <tr key={pkg.id} className="hover:bg-gray-50">
                      <td className="p-3">
                        <Link
                          to={`/admin/packages/${pkg.id}`}
                          className="font-medium text-cargo-600 hover:underline"
                        >
                          {pkg.externalTrackingNumber}
                        </Link>
                      </td>
                      <td className="p-3 text-gray-600">
                        {pkg.description || '-'}
                      </td>
                      <td className="p-3 text-gray-600">
                        {pkg.weight ? `${pkg.weight} kg` : '-'}
                      </td>
                      <td className="p-3 text-gray-600">
                        {pkg.user?.name || pkg.user?.email || '-'}
                      </td>
                      <td className="p-3">
                        <StatusBadge status={pkg.status} type="package" size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Update Shipment Status</h3>
              <button
                onClick={() => setShowStatusModal(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-500 text-sm mb-4">
              This will also update the status of all packages in this shipment.
            </p>
            <div className="space-y-2">
              {availableStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusUpdate(status)}
                  disabled={updateStatus.isPending}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    status === shipment.status
                      ? 'bg-cargo-50 border-cargo-500'
                      : 'hover:bg-gray-50 border-gray-200'
                  }`}
                >
                  <span className="font-medium">{MASTER_SHIPMENT_STATUS_LABELS[status]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Packages Modal */}
      {showAddPackagesModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-lg w-full mx-4 p-6 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add Packages to Shipment</h3>
              <button
                onClick={() => {
                  setShowAddPackagesModal(false);
                  setSelectedPackages([]);
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search packages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input w-full pl-10"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {filteredWarehousePackages?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No packages available in warehouse
                </div>
              ) : (
                filteredWarehousePackages?.map((pkg) => (
                  <label
                    key={pkg.id}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedPackages.includes(pkg.id)
                        ? 'bg-cargo-50 border-cargo-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPackages.includes(pkg.id)}
                      onChange={() =>
                        setSelectedPackages((prev) =>
                          prev.includes(pkg.id)
                            ? prev.filter((id) => id !== pkg.id)
                            : [...prev, pkg.id]
                        )
                      }
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${
                      selectedPackages.includes(pkg.id)
                        ? 'bg-cargo-600 border-cargo-600'
                        : 'border-gray-300'
                    }`}>
                      {selectedPackages.includes(pkg.id) && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{pkg.externalTrackingNumber}</p>
                      <p className="text-sm text-gray-500">{pkg.description || 'No description'}</p>
                    </div>
                  </label>
                ))
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setShowAddPackagesModal(false);
                  setSelectedPackages([]);
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleAddPackages}
                isLoading={assignPackages.isPending}
                disabled={selectedPackages.length === 0}
              >
                Add {selectedPackages.length} Packages
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
