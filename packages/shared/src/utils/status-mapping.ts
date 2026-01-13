import { PackageStatus, MasterShipmentStatus } from '../enums';
import { PACKAGE_STATUS_ORDER, MASTER_SHIPMENT_STATUS_ORDER } from '../constants/status';

/**
 * Master Shipment Status → Package Status Mapping
 * 
 * When a master shipment status changes, all linked packages
 * should be updated to the corresponding package status.
 */
export const MASTER_TO_PACKAGE_STATUS_MAP: Record<MasterShipmentStatus, PackageStatus> = {
  [MasterShipmentStatus.CREATED]: PackageStatus.WAREHOUSE_RECEIVED,
  [MasterShipmentStatus.LOADING]: PackageStatus.WAREHOUSE_RECEIVED,
  [MasterShipmentStatus.LOADED]: PackageStatus.LOADED_ON_TRUCK,
  [MasterShipmentStatus.DEPARTED]: PackageStatus.IN_INTERNATIONAL_TRANSIT,
  [MasterShipmentStatus.AT_BORDER]: PackageStatus.AT_BORDER,
  [MasterShipmentStatus.CUSTOMS_CLEARING]: PackageStatus.CUSTOMS_CLEARING,
  [MasterShipmentStatus.IN_TRANSIT]: PackageStatus.IN_INTERNATIONAL_TRANSIT,
  [MasterShipmentStatus.ARRIVED]: PackageStatus.ARRIVED_MONGOLIA,
  [MasterShipmentStatus.UNLOADING]: PackageStatus.ARRIVED_MONGOLIA,
  [MasterShipmentStatus.UNLOADED]: PackageStatus.READY_FOR_PICKUP,
};

/**
 * Get the index of a package status in the status order
 */
export function getPackageStatusIndex(status: PackageStatus): number {
  return PACKAGE_STATUS_ORDER.indexOf(status);
}

/**
 * Get the index of a master shipment status in the status order
 */
export function getMasterShipmentStatusIndex(status: MasterShipmentStatus): number {
  return MASTER_SHIPMENT_STATUS_ORDER.indexOf(status);
}

/**
 * Check if status A is before status B
 */
export function isPackageStatusBefore(statusA: PackageStatus, statusB: PackageStatus): boolean {
  return getPackageStatusIndex(statusA) < getPackageStatusIndex(statusB);
}

/**
 * Check if status A is after status B
 */
export function isPackageStatusAfter(statusA: PackageStatus, statusB: PackageStatus): boolean {
  return getPackageStatusIndex(statusA) > getPackageStatusIndex(statusB);
}

/**
 * Get the derived package status from a master shipment status
 */
export function derivePackageStatusFromMaster(masterStatus: MasterShipmentStatus): PackageStatus {
  return MASTER_TO_PACKAGE_STATUS_MAP[masterStatus];
}

/**
 * Validate if a package status transition is allowed
 * 
 * Rules:
 * - Can always move forward in status order
 * - Admin can override (manual flag)
 * - Cannot regress unless forced
 */
export function isValidPackageStatusTransition(
  currentStatus: PackageStatus,
  newStatus: PackageStatus,
  options: { allowRegression?: boolean } = {}
): boolean {
  const { allowRegression = false } = options;
  
  const currentIndex = getPackageStatusIndex(currentStatus);
  const newIndex = getPackageStatusIndex(newStatus);
  
  // Forward progress is always allowed
  if (newIndex > currentIndex) {
    return true;
  }
  
  // Same status is allowed (no change)
  if (newIndex === currentIndex) {
    return true;
  }
  
  // Regression only if explicitly allowed
  return allowRegression;
}

/**
 * Get all completed statuses for a given current status
 * (for timeline display)
 */
export function getCompletedPackageStatuses(currentStatus: PackageStatus): PackageStatus[] {
  const currentIndex = getPackageStatusIndex(currentStatus);
  return PACKAGE_STATUS_ORDER.slice(0, currentIndex + 1);
}

/**
 * Get all pending statuses for a given current status
 * (for timeline display)
 */
export function getPendingPackageStatuses(currentStatus: PackageStatus): PackageStatus[] {
  const currentIndex = getPackageStatusIndex(currentStatus);
  return PACKAGE_STATUS_ORDER.slice(currentIndex + 1);
}

/**
 * Check if a package can be assigned to a master shipment
 * Package must be at WAREHOUSE_RECEIVED status
 */
export function canAssignToMasterShipment(packageStatus: PackageStatus): boolean {
  return packageStatus === PackageStatus.WAREHOUSE_RECEIVED;
}

/**
 * Check if a package status can be manually overridden
 * Cannot override once delivered
 */
export function canOverridePackageStatus(currentStatus: PackageStatus): boolean {
  return currentStatus !== PackageStatus.DELIVERED;
}

/**
 * Check if master shipment status update should propagate to packages
 */
export function shouldPropagateToPackages(masterStatus: MasterShipmentStatus): boolean {
  // All statuses except CREATED and LOADING propagate
  return masterStatus !== MasterShipmentStatus.CREATED && 
         masterStatus !== MasterShipmentStatus.LOADING;
}

/**
 * Calculate progress percentage for package status
 */
export function calculatePackageProgress(status: PackageStatus): number {
  const index = getPackageStatusIndex(status);
  const total = PACKAGE_STATUS_ORDER.length - 1;
  return Math.round((index / total) * 100);
}

/**
 * Calculate progress percentage for master shipment status
 */
export function calculateMasterShipmentProgress(status: MasterShipmentStatus): number {
  const index = getMasterShipmentStatusIndex(status);
  const total = MASTER_SHIPMENT_STATUS_ORDER.length - 1;
  return Math.round((index / total) * 100);
}
