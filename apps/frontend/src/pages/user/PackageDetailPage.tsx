import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Truck } from 'lucide-react';
import { usePackage, usePackageTimeline } from '../../hooks/usePackages';
import { StatusBadge, PageLoader } from '../../components/ui';
import { TrackingTimeline } from '../../components/tracking/TrackingTimeline';
import { 
  PackageStatus, 
  COURIER_LABELS, 
  CourierProvider,
  isPreWarehouseStatus,
  calculatePackageProgress,
} from '@cargo/shared';

export default function PackageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: pkg, isLoading } = usePackage(id!);
  const { data: timelineData } = usePackageTimeline(id!);

  if (isLoading) return <PageLoader />;
  if (!pkg) return <div>Package not found</div>;

  const progress = calculatePackageProgress(pkg.status as PackageStatus);
  const showExternalTracking = isPreWarehouseStatus(pkg.status as PackageStatus);

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/packages"
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to packages
      </Link>

      {/* Header Card */}
      <div className="card">
        <div className="card-body">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center">
                <Package className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {pkg.externalTrackingNumber}
                </h1>
                <p className="text-gray-500">
                  {COURIER_LABELS[pkg.courier as CourierProvider]}
                </p>
                {pkg.description && (
                  <p className="text-sm text-gray-400 mt-1">{pkg.description}</p>
                )}
              </div>
            </div>
            <StatusBadge status={pkg.status as PackageStatus} />
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-500">Delivery Progress</span>
              <span className="font-medium text-gray-900">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Master Shipment Info */}
          {pkg.masterShipment && (
            <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-center space-x-3">
                <Truck className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">
                    Loaded on Truck: {pkg.masterShipment.truckCode}
                  </p>
                  <p className="text-sm text-amber-600">
                    Route: {pkg.masterShipment.route.replace('_', ' → ')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tracking Timeline */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900">Tracking History</h2>
          </div>
          <div className="card-body">
            <TrackingTimeline
              currentStatus={pkg.status as PackageStatus}
              trackingLogs={timelineData?.timeline}
            />
          </div>
        </div>

        {/* Package Details */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-gray-900">Package Details</h2>
            </div>
            <div className="card-body space-y-4">
              <div>
                <label className="text-sm text-gray-500">Tracking Number</label>
                <p className="font-medium">{pkg.externalTrackingNumber}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Courier</label>
                <p className="font-medium">
                  {COURIER_LABELS[pkg.courier as CourierProvider]}
                </p>
              </div>
              {pkg.weight && (
                <div>
                  <label className="text-sm text-gray-500">Weight</label>
                  <p className="font-medium">{pkg.weight} kg</p>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500">Created</label>
                <p className="font-medium">
                  {new Date(pkg.createdAt).toLocaleDateString()}
                </p>
              </div>
              {pkg.warehouseReceivedAt && (
                <div>
                  <label className="text-sm text-gray-500">Warehouse Received</label>
                  <p className="font-medium">
                    {new Date(pkg.warehouseReceivedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* External Tracking (if pre-warehouse) */}
          {showExternalTracking && timelineData?.externalTracking && (
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold text-gray-900">
                  Courier Tracking
                </h2>
              </div>
              <div className="card-body">
                <div className="space-y-3">
                  {timelineData.externalTracking.events?.map((event: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-start space-x-3 text-sm"
                    >
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5" />
                      <div>
                        <p className="font-medium">{event.description}</p>
                        {event.location && (
                          <p className="text-gray-500">{event.location}</p>
                        )}
                        <p className="text-xs text-gray-400">
                          {new Date(event.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
