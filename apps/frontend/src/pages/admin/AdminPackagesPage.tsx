import { useState } from 'react';
import { Package, Search, CheckCircle } from 'lucide-react';
import { useAdminPackages, useMarkPackageReceived, useUpdatePackageStatus } from '../../hooks/useAdmin';
import { StatusBadge, PageLoader, Button, EmptyState } from '../../components/ui';
import { PackageStatus, PACKAGE_STATUS_LABELS, COURIER_LABELS, CourierProvider } from '@cargo/shared';
import toast from 'react-hot-toast';

export default function AdminPackagesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PackageStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, refetch } = useAdminPackages(page, 20, {
    status: statusFilter || undefined,
  });
  const markReceivedMutation = useMarkPackageReceived();
  const updateStatusMutation = useUpdatePackageStatus();

  const handleMarkReceived = async (packageId: string) => {
    try {
      await markReceivedMutation.mutateAsync(packageId);
      toast.success('Package marked as received');
      refetch();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to mark as received');
    }
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...Object.entries(PACKAGE_STATUS_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Packages</h1>
        <p className="text-gray-500">Manage and track all customer packages</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by tracking number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as PackageStatus | '');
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

      {/* Packages Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tracking
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Courier
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Shipment
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.data?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8">
                    <EmptyState
                      title="No packages found"
                      description="No packages match your filters"
                      icon={<Package className="w-8 h-8 text-gray-400" />}
                    />
                  </td>
                </tr>
              ) : (
                data?.data?.map((pkg: any) => (
                  <tr key={pkg.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {pkg.externalTrackingNumber}
                        </p>
                        {pkg.description && (
                          <p className="text-xs text-gray-500 truncate max-w-xs">
                            {pkg.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {COURIER_LABELS[pkg.courier as CourierProvider]}
                    </td>
                    <td className="px-4 py-3">
                      {pkg.user && (
                        <div>
                          <p className="text-sm font-medium">
                            {pkg.user.firstName} {pkg.user.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{pkg.user.email}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={pkg.status as PackageStatus} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {pkg.masterShipment?.truckCode || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {(pkg.status === PackageStatus.CREATED ||
                          pkg.status === PackageStatus.SELLER_SHIPPED ||
                          pkg.status === PackageStatus.IN_CHINA_TRANSIT) && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleMarkReceived(pkg.id)}
                            isLoading={markReceivedMutation.isPending}
                            leftIcon={<CheckCircle className="w-3 h-3" />}
                          >
                            Receive
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * 20 + 1} to{' '}
              {Math.min(page * 20, data.pagination.total)} of {data.pagination.total}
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
    </div>
  );
}
