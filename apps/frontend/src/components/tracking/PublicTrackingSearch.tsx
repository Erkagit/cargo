import { useState, FormEvent } from 'react';
import { 
  Search, 
  Package, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  Truck,
  MapPin,
  X
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { usePublicTracking } from '../../hooks/usePublicTracking';
import { PACKAGE_STATUS_COLORS, PackageStatus } from '@cargo/shared';

/**
 * Public Tracking Search Component
 * Allows users to check package status without logging in
 */
export function PublicTrackingSearch() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const { tracking, isLoading, error, search, clear } = usePublicTracking();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    search(trackingNumber);
  };

  const handleClear = () => {
    setTrackingNumber('');
    clear();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Search Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Tracking дугаараа оруулна уу..."
            className="pl-12 h-14 text-lg"
            disabled={isLoading}
          />
          {trackingNumber && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <Button 
          type="submit" 
          size="lg" 
          className="h-14 px-8"
          disabled={isLoading || !trackingNumber.trim()}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Хайж байна...
            </>
          ) : (
            <>
              <Search className="w-5 h-5 mr-2" />
              Хайх
            </>
          )}
        </Button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-medium">Бараа олдсонгүй</p>
            <p className="text-red-600 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {tracking && (
        <div className="mt-6 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <Package className="w-6 h-6" />
              <span className="text-lg font-medium">Tracking: {tracking.trackingNumber}</span>
            </div>
            <p className="text-primary-100 text-sm">
              Courier: {tracking.courier.replace(/_/g, ' ')}
            </p>
          </div>

          {/* Status Card */}
          <div className="p-6">
            {/* Current Status */}
            <div className="flex items-center gap-4 mb-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${PACKAGE_STATUS_COLORS[tracking.statusCode as PackageStatus]}20` }}
              >
                {tracking.progress === 100 ? (
                  <CheckCircle2 
                    className="w-8 h-8" 
                    style={{ color: PACKAGE_STATUS_COLORS[tracking.statusCode as PackageStatus] }}
                  />
                ) : (
                  <Truck 
                    className="w-8 h-8" 
                    style={{ color: PACKAGE_STATUS_COLORS[tracking.statusCode as PackageStatus] }}
                  />
                )}
              </div>
              <div>
                <h3 
                  className="text-xl font-bold"
                  style={{ color: PACKAGE_STATUS_COLORS[tracking.statusCode as PackageStatus] }}
                >
                  {tracking.currentStatus}
                </h3>
                <p className="text-gray-600 text-sm mt-1">{tracking.statusDescription}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Явц</span>
                <span>{tracking.progress}%</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${tracking.progress}%`,
                    backgroundColor: PACKAGE_STATUS_COLORS[tracking.statusCode as PackageStatus]
                  }}
                />
              </div>
            </div>

            {/* Timeline */}
            {tracking.trackingEvents.length > 0 && (
              <div className="border-t pt-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Хөдөлгөөний түүх
                </h4>
                <div className="space-y-4">
                  {tracking.trackingEvents.slice(0, 5).map((event, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div 
                          className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-primary-600' : 'bg-gray-300'}`}
                        />
                        {index < Math.min(tracking.trackingEvents.length - 1, 4) && (
                          <div className="w-0.5 h-full bg-gray-200 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className={`font-medium ${index === 0 ? 'text-gray-900' : 'text-gray-600'}`}>
                          {event.status}
                        </p>
                        {event.description && (
                          <p className="text-sm text-gray-500 mt-1">{event.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(event.timestamp).toLocaleString('mn-MN')}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Last Updated */}
            <div className="mt-6 pt-4 border-t text-center text-sm text-gray-500">
              Сүүлд шинэчлэгдсэн: {new Date(tracking.lastUpdated).toLocaleString('mn-MN')}
            </div>
          </div>
        </div>
      )}

      {/* Help Text */}
      {!tracking && !error && (
        <p className="mt-4 text-center text-gray-500 text-sm">
          Taobao, 1688 эсвэл бусад дэлгүүрийн tracking дугаараа оруулна уу
        </p>
      )}
    </div>
  );
}
