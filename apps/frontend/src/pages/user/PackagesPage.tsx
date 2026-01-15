import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Plus, Search } from 'lucide-react';
import { usePackages, useSearchPackages } from '../../hooks/usePackages';
import { StatusBadge, PageLoader, Button, EmptyState } from '../../components/ui';
import { PackageStatus, COURIER_LABELS, CourierProvider, type Package as PackageType } from '@cargo/shared';

export default function PackagesPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data, isLoading } = usePackages(page, 10);
  const { data: searchResults, isLoading: searching } = useSearchPackages(searchQuery);

  const packages = searchQuery.length >= 3 ? searchResults : data?.data;
  const pagination = data?.pagination;

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Packages</h1>
          <p className="text-gray-500">Track all your packages from China</p>
        </div>
        <Link to="/packages/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Add Package
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by tracking number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Packages List */}
      <div className="card shadow-sm border border-gray-100 overflow-hidden">
        {packages?.length === 0 ? (
          <EmptyState
            title={searchQuery ? 'No packages found' : 'No packages yet'}
            description={
              searchQuery
                ? 'Try a different tracking number or check your spelling'
                : 'Add your first package to start tracking shipments from China'
            }
            action={
              !searchQuery
                ? {
                    label: "Add Package",
                    href: "/packages/new",
                  }
                : undefined
            }
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {packages?.map((pkg: PackageType) => (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.id}`}
                className="group block p-4 hover:bg-gray-50 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-50 group-hover:bg-white rounded-xl flex items-center justify-center border border-gray-100 group-hover:border-gray-200 transition-colors">
                      <Package className="w-6 h-6 text-primary-600 group-hover:scale-110 transition-transform duration-200" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">
                        {pkg.externalTrackingNumber}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                          {COURIER_LABELS[pkg.courier as CourierProvider]}
                        </span>
                        {pkg.description && (
                          <span className="text-sm text-gray-400 truncate max-w-[200px] border-l pl-2 border-gray-200">
                            {pkg.description}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={pkg.status as PackageStatus} size="sm" />
                    <span className="text-xs text-gray-400 font-mono">
                      {new Date(pkg.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && !searchQuery && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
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
                disabled={page === pagination.totalPages}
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
