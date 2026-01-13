/**
 * Package Status Enum
 * Represents the lifecycle of an individual package
 */
export enum PackageStatus {
  // Pre-warehouse stages (external tracking)
  CREATED = 'CREATED',
  SELLER_SHIPPED = 'SELLER_SHIPPED',
  IN_CHINA_TRANSIT = 'IN_CHINA_TRANSIT',
  
  // Warehouse stage
  WAREHOUSE_RECEIVED = 'WAREHOUSE_RECEIVED',
  
  // International shipping stages (internal tracking)
  LOADED_ON_TRUCK = 'LOADED_ON_TRUCK',
  IN_INTERNATIONAL_TRANSIT = 'IN_INTERNATIONAL_TRANSIT',
  AT_BORDER = 'AT_BORDER',
  CUSTOMS_CLEARING = 'CUSTOMS_CLEARING',
  
  // Final stages
  ARRIVED_MONGOLIA = 'ARRIVED_MONGOLIA',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  DELIVERED = 'DELIVERED',
}

/**
 * Master Shipment Status Enum
 * Represents the lifecycle of a consolidated truck shipment
 */
export enum MasterShipmentStatus {
  CREATED = 'CREATED',
  LOADING = 'LOADING',
  LOADED = 'LOADED',
  DEPARTED = 'DEPARTED',
  AT_BORDER = 'AT_BORDER',
  CUSTOMS_CLEARING = 'CUSTOMS_CLEARING',
  IN_TRANSIT = 'IN_TRANSIT',
  ARRIVED = 'ARRIVED',
  UNLOADING = 'UNLOADING',
  UNLOADED = 'UNLOADED',
}

/**
 * User Roles
 */
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

/**
 * Entity Type for Tracking Logs
 */
export enum EntityType {
  PACKAGE = 'PACKAGE',
  MASTER_SHIPMENT = 'MASTER_SHIPMENT',
}

/**
 * Courier providers (China domestic)
 */
export enum CourierProvider {
  SF_EXPRESS = 'SF_EXPRESS',
  ZTO = 'ZTO',
  YTO = 'YTO',
  YUNDA = 'YUNDA',
  STO = 'STO',
  EMS = 'EMS',
  JD_LOGISTICS = 'JD_LOGISTICS',
  CAINIAO = 'CAINIAO',
  OTHER = 'OTHER',
}

/**
 * Shipping Routes
 */
export enum ShippingRoute {
  GUANGZHOU_ULAANBAATAR = 'GUANGZHOU_ULAANBAATAR',
  SHENZHEN_ULAANBAATAR = 'SHENZHEN_ULAANBAATAR',
  SHANGHAI_ULAANBAATAR = 'SHANGHAI_ULAANBAATAR',
  BEIJING_ULAANBAATAR = 'BEIJING_ULAANBAATAR',
  ERENHOT_ZAMYN_UUD = 'ERENHOT_ZAMYN_UUD',
}
