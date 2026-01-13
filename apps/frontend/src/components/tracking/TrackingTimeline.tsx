import { clsx } from 'clsx';
import { Check, Circle, Clock } from 'lucide-react';
import {
  PackageStatus,
  PACKAGE_STATUS_ORDER,
  PACKAGE_STATUS_LABELS,
  PACKAGE_STATUS_COLORS,
  getCompletedPackageStatuses,
} from '@cargo/shared';
import type { TrackingLog } from '@cargo/shared';

interface TrackingTimelineProps {
  currentStatus: PackageStatus;
  trackingLogs?: TrackingLog[];
  className?: string;
}

export function TrackingTimeline({ 
  currentStatus, 
  trackingLogs = [],
  className 
}: TrackingTimelineProps) {
  const completedStatuses = getCompletedPackageStatuses(currentStatus);
  const currentIndex = PACKAGE_STATUS_ORDER.indexOf(currentStatus);

  // Group logs by status
  const logsByStatus = trackingLogs.reduce((acc, log) => {
    if (!acc[log.status]) acc[log.status] = [];
    acc[log.status].push(log);
    return acc;
  }, {} as Record<string, TrackingLog[]>);

  return (
    <div className={clsx('relative', className)}>
      <ol className="relative border-l-2 border-gray-200 ml-3">
        {PACKAGE_STATUS_ORDER.map((status, index) => {
          const isCompleted = completedStatuses.includes(status);
          const isCurrent = status === currentStatus;
          const isPending = index > currentIndex;
          const color = PACKAGE_STATUS_COLORS[status];
          const statusLogs = logsByStatus[status] || [];
          const latestLog = statusLogs[0];

          return (
            <li key={status} className="mb-8 ml-6">
              {/* Status Icon */}
              <span
                className={clsx(
                  'absolute flex items-center justify-center w-8 h-8 rounded-full -left-4 ring-4 ring-white',
                  isCompleted && 'bg-green-500',
                  isCurrent && 'bg-primary-500 animate-pulse',
                  isPending && 'bg-gray-200'
                )}
                style={isCompleted ? { backgroundColor: color } : undefined}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 text-white" />
                ) : isCurrent ? (
                  <Clock className="w-4 h-4 text-white" />
                ) : (
                  <Circle className="w-4 h-4 text-gray-400" />
                )}
              </span>

              {/* Status Content */}
              <div className={clsx(isPending && 'opacity-50')}>
                <h3
                  className={clsx(
                    'font-medium',
                    isCompleted && 'text-gray-900',
                    isCurrent && 'text-primary-600',
                    isPending && 'text-gray-400'
                  )}
                >
                  {PACKAGE_STATUS_LABELS[status]}
                </h3>

                {latestLog && (
                  <div className="mt-1 text-sm text-gray-500">
                    {latestLog.description && (
                      <p>{latestLog.description}</p>
                    )}
                    {latestLog.location && (
                      <p className="text-gray-400">{latestLog.location}</p>
                    )}
                    <time className="text-xs text-gray-400">
                      {new Date(latestLog.timestamp).toLocaleString()}
                    </time>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
