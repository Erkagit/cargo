import { clsx } from 'clsx';
import { 
  PackageStatus, 
  MasterShipmentStatus,
  PACKAGE_STATUS_LABELS,
  MASTER_SHIPMENT_STATUS_LABELS,
  PACKAGE_STATUS_COLORS,
  MASTER_SHIPMENT_STATUS_COLORS,
} from '@cargo/shared';

interface StatusBadgeProps {
  status: PackageStatus | MasterShipmentStatus;
  type?: 'package' | 'shipment';
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, type = 'package', size = 'md' }: StatusBadgeProps) {
  const label = type === 'package' 
    ? PACKAGE_STATUS_LABELS[status as PackageStatus]
    : MASTER_SHIPMENT_STATUS_LABELS[status as MasterShipmentStatus];
    
  const color = type === 'package'
    ? PACKAGE_STATUS_COLORS[status as PackageStatus]
    : MASTER_SHIPMENT_STATUS_COLORS[status as MasterShipmentStatus];

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
      style={{
        backgroundColor: `${color}20`,
        color: color,
      }}
    >
      <span
        className={clsx(
          'rounded-full mr-1.5',
          size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
        )}
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
