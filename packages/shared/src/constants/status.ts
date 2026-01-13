import { PackageStatus, MasterShipmentStatus } from '../enums';

/**
 * Status Display Labels (English)
 */
export const PACKAGE_STATUS_LABELS: Record<PackageStatus, string> = {
  [PackageStatus.CREATED]: 'Order Created',
  [PackageStatus.SELLER_SHIPPED]: 'Shipped by Seller',
  [PackageStatus.IN_CHINA_TRANSIT]: 'In Transit (China)',
  [PackageStatus.WAREHOUSE_RECEIVED]: 'Received at Warehouse',
  [PackageStatus.LOADED_ON_TRUCK]: 'Loaded on Truck',
  [PackageStatus.IN_INTERNATIONAL_TRANSIT]: 'In International Transit',
  [PackageStatus.AT_BORDER]: 'At Border',
  [PackageStatus.CUSTOMS_CLEARING]: 'Customs Clearing',
  [PackageStatus.ARRIVED_MONGOLIA]: 'Arrived in Mongolia',
  [PackageStatus.READY_FOR_PICKUP]: 'Ready for Pickup',
  [PackageStatus.DELIVERED]: 'Delivered',
};

export const MASTER_SHIPMENT_STATUS_LABELS: Record<MasterShipmentStatus, string> = {
  [MasterShipmentStatus.CREATED]: 'Created',
  [MasterShipmentStatus.LOADING]: 'Loading',
  [MasterShipmentStatus.LOADED]: 'Loaded',
  [MasterShipmentStatus.DEPARTED]: 'Departed',
  [MasterShipmentStatus.AT_BORDER]: 'At Border',
  [MasterShipmentStatus.CUSTOMS_CLEARING]: 'Customs Clearing',
  [MasterShipmentStatus.IN_TRANSIT]: 'In Transit',
  [MasterShipmentStatus.ARRIVED]: 'Arrived',
  [MasterShipmentStatus.UNLOADING]: 'Unloading',
  [MasterShipmentStatus.UNLOADED]: 'Unloaded',
};

/**
 * Status Display Labels (Mongolian)
 */
export const PACKAGE_STATUS_LABELS_MN: Record<PackageStatus, string> = {
  [PackageStatus.CREATED]: 'Захиалга үүссэн',
  [PackageStatus.SELLER_SHIPPED]: 'Худалдагч илгээсэн',
  [PackageStatus.IN_CHINA_TRANSIT]: 'Хятадад тээвэрлэгдэж байна',
  [PackageStatus.WAREHOUSE_RECEIVED]: 'Агуулахад хүлээн авсан',
  [PackageStatus.LOADED_ON_TRUCK]: 'Машинд ачсан',
  [PackageStatus.IN_INTERNATIONAL_TRANSIT]: 'Олон улсын тээвэрт',
  [PackageStatus.AT_BORDER]: 'Хилд',
  [PackageStatus.CUSTOMS_CLEARING]: 'Гаалийн бүрдүүлэлт',
  [PackageStatus.ARRIVED_MONGOLIA]: 'Монголд ирсэн',
  [PackageStatus.READY_FOR_PICKUP]: 'Авахад бэлэн',
  [PackageStatus.DELIVERED]: 'Хүргэгдсэн',
};

/**
 * Status order for timeline display
 */
export const PACKAGE_STATUS_ORDER: PackageStatus[] = [
  PackageStatus.CREATED,
  PackageStatus.SELLER_SHIPPED,
  PackageStatus.IN_CHINA_TRANSIT,
  PackageStatus.WAREHOUSE_RECEIVED,
  PackageStatus.LOADED_ON_TRUCK,
  PackageStatus.IN_INTERNATIONAL_TRANSIT,
  PackageStatus.AT_BORDER,
  PackageStatus.CUSTOMS_CLEARING,
  PackageStatus.ARRIVED_MONGOLIA,
  PackageStatus.READY_FOR_PICKUP,
  PackageStatus.DELIVERED,
];

export const MASTER_SHIPMENT_STATUS_ORDER: MasterShipmentStatus[] = [
  MasterShipmentStatus.CREATED,
  MasterShipmentStatus.LOADING,
  MasterShipmentStatus.LOADED,
  MasterShipmentStatus.DEPARTED,
  MasterShipmentStatus.AT_BORDER,
  MasterShipmentStatus.CUSTOMS_CLEARING,
  MasterShipmentStatus.IN_TRANSIT,
  MasterShipmentStatus.ARRIVED,
  MasterShipmentStatus.UNLOADING,
  MasterShipmentStatus.UNLOADED,
];

/**
 * Status Colors for UI
 */
export const PACKAGE_STATUS_COLORS: Record<PackageStatus, string> = {
  [PackageStatus.CREATED]: '#6B7280', // gray
  [PackageStatus.SELLER_SHIPPED]: '#3B82F6', // blue
  [PackageStatus.IN_CHINA_TRANSIT]: '#3B82F6', // blue
  [PackageStatus.WAREHOUSE_RECEIVED]: '#8B5CF6', // purple
  [PackageStatus.LOADED_ON_TRUCK]: '#F59E0B', // amber
  [PackageStatus.IN_INTERNATIONAL_TRANSIT]: '#F59E0B', // amber
  [PackageStatus.AT_BORDER]: '#EF4444', // red
  [PackageStatus.CUSTOMS_CLEARING]: '#EF4444', // red
  [PackageStatus.ARRIVED_MONGOLIA]: '#10B981', // green
  [PackageStatus.READY_FOR_PICKUP]: '#10B981', // green
  [PackageStatus.DELIVERED]: '#059669', // emerald
};

export const MASTER_SHIPMENT_STATUS_COLORS: Record<MasterShipmentStatus, string> = {
  [MasterShipmentStatus.CREATED]: '#6B7280',
  [MasterShipmentStatus.LOADING]: '#8B5CF6',
  [MasterShipmentStatus.LOADED]: '#8B5CF6',
  [MasterShipmentStatus.DEPARTED]: '#F59E0B',
  [MasterShipmentStatus.AT_BORDER]: '#EF4444',
  [MasterShipmentStatus.CUSTOMS_CLEARING]: '#EF4444',
  [MasterShipmentStatus.IN_TRANSIT]: '#F59E0B',
  [MasterShipmentStatus.ARRIVED]: '#10B981',
  [MasterShipmentStatus.UNLOADING]: '#10B981',
  [MasterShipmentStatus.UNLOADED]: '#059669',
};

/**
 * Pre-warehouse statuses (external tracking applies)
 */
export const PRE_WAREHOUSE_STATUSES: PackageStatus[] = [
  PackageStatus.CREATED,
  PackageStatus.SELLER_SHIPPED,
  PackageStatus.IN_CHINA_TRANSIT,
];

/**
 * Check if status is pre-warehouse
 */
export function isPreWarehouseStatus(status: PackageStatus): boolean {
  return PRE_WAREHOUSE_STATUSES.includes(status);
}

/**
 * Check if package uses external tracking
 */
export function usesExternalTracking(status: PackageStatus): boolean {
  return isPreWarehouseStatus(status);
}
