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
  size?: 'sm' | 'md' | 'lg';
}

const STATUS_ICONS: Record<string, string> = {
  // Can add custom icons here if needed, or mapping logic
};

export function StatusBadge({ status, type = 'package', size = 'md' }: StatusBadgeProps) {
  const label = type === 'package' 
    ? PACKAGE_STATUS_LABELS[status as PackageStatus]
    : MASTER_SHIPMENT_STATUS_LABELS[status as MasterShipmentStatus];
    
  const color = type === 'package'
    ? PACKAGE_STATUS_COLORS[status as PackageStatus]
    : MASTER_SHIPMENT_STATUS_COLORS[status as MasterShipmentStatus];

  // Helper to determine if we should use dark text on light bg or white on dark
  // For now using the existing cohesive style of 
  const isLight = true;

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full border',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'md' ? 'px-2.5 py-0.5 text-sm' : 'px-3 py-1 text-base'
      )}
      style={{
        backgroundColor: `${color}10`, // More subtle background
        color: color,
        borderColor: `${color}20`,
      }}
    >
      <span
        className={clsx(
          'rounded-full mr-1.5 animate-pulse',
          size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
        )}
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
