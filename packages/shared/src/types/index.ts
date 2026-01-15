import { 
  PackageStatus, 
  MasterShipmentStatus, 
  UserRole, 
  EntityType, 
  CourierProvider,
  ShippingRoute 
} from '../enums';

/**
 * User Type
 */
export interface User {
  id: string;
  email?: string;
  phone: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCreateInput {
  phone: string;
  password: string;
}

export interface UserLoginInput {
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken?: string;
}

/**
 * Package Type
 */
export interface Package {
  id: string;
  userId: string;
  externalTrackingNumber: string;
  courier: CourierProvider;
  description?: string;
  weight?: number;
  status: PackageStatus;
  warehouseReceivedAt?: Date;
  masterShipmentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PackageCreateInput {
  externalTrackingNumber: string;
  courier: CourierProvider;
  description?: string;
  weight?: number;
}

export interface PackageUpdateInput {
  status?: PackageStatus;
  description?: string;
  weight?: number;
  warehouseReceivedAt?: Date;
  masterShipmentId?: string;
}

export interface PackageWithDetails extends Package {
  user?: Pick<User, 'id' | 'email' | 'firstName' | 'lastName'>;
  masterShipment?: MasterShipment;
  trackingLogs?: TrackingLog[];
  externalTracking?: ExternalTrackingEvent[];
}

/**
 * Master Shipment Type
 */
export interface MasterShipment {
  id: string;
  truckCode: string;
  route: ShippingRoute;
  status: MasterShipmentStatus;
  driverName?: string;
  driverPhone?: string;
  estimatedDeparture?: Date;
  departedAt?: Date;
  estimatedArrival?: Date;
  arrivedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MasterShipmentCreateInput {
  truckCode: string;
  route: ShippingRoute;
  driverName?: string;
  driverPhone?: string;
  estimatedDeparture?: Date;
  estimatedArrival?: Date;
  notes?: string;
}

export interface MasterShipmentUpdateInput {
  status?: MasterShipmentStatus;
  driverName?: string;
  driverPhone?: string;
  estimatedDeparture?: Date;
  departedAt?: Date;
  estimatedArrival?: Date;
  arrivedAt?: Date;
  notes?: string;
}

export interface MasterShipmentWithPackages extends MasterShipment {
  packages?: Package[];
  packageCount?: number;
  trackingLogs?: TrackingLog[];
}

/**
 * Tracking Log Type
 */
export interface TrackingLog {
  id: string;
  entityType: EntityType;
  entityId: string;
  status: string;
  description?: string;
  location?: string;
  metadata?: Record<string, unknown>;
  createdBy?: string;
  timestamp: Date;
  createdAt: Date;
}

export interface TrackingLogCreateInput {
  entityType: EntityType;
  entityId: string;
  status: string;
  description?: string;
  location?: string;
  metadata?: Record<string, unknown>;
}

/**
 * External Tracking (from courier API)
 */
export interface ExternalTrackingEvent {
  timestamp: Date;
  status: string;
  description: string;
  location?: string;
}

export interface ExternalTrackingResponse {
  trackingNumber: string;
  courier: CourierProvider;
  events: ExternalTrackingEvent[];
  currentStatus: string;
  lastUpdated: Date;
}

/**
 * API Response Types
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Dashboard Statistics
 */
export interface DashboardStats {
  totalPackages: number;
  packagesInTransit: number;
  packagesDelivered: number;
  pendingPickup: number;
  activeMasterShipments: number;
}

export interface AdminDashboardStats extends DashboardStats {
  totalUsers: number;
  warehousePackages: number;
  packagesToday: number;
  shipmentsThisWeek: number;
}

/**
 * Bulk Operations
 */
export interface BulkAssignPackagesInput {
  packageIds: string[];
  masterShipmentId: string;
}

export interface BulkUpdateResult {
  success: boolean;
  updatedCount: number;
  failedIds: string[];
  errors?: string[];
}

/**
 * Announcement Type
 */
export interface Announcement {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CreateAnnouncementInput {
  title: string;
  content: string;
  isActive?: boolean;
}

export interface UpdateAnnouncementInput {
  title?: string;
  content?: string;
  isActive?: boolean;
}

/**
 * Public Tracking Types (for unauthenticated access)
 * These types contain NO sensitive user data
 */
export interface PublicTrackingEvent {
  status: string;
  description?: string;
  location?: string;
  timestamp: Date;
}

export interface PublicTrackingResult {
  trackingNumber: string;
  courier: CourierProvider;
  currentStatus: string;
  statusCode: PackageStatus;
  statusDescription: string;
  lastUpdated: Date;
  registeredAt: Date;
  trackingEvents: PublicTrackingEvent[];
  progress: number; // 0-100 percentage
}
