import prisma from '../lib/prisma.js';
import { NotFoundError, BadRequestError } from '../middleware/error.js';
import { 
  PackageStatus, 
  EntityType, 
  CourierProvider,
  canAssignToMasterShipment,
  isPreWarehouseStatus,
  PACKAGE_STATUS_LABELS,
} from '@cargo/shared';
import type { 
  Package, 
  PackageCreateInput, 
  PackageUpdateInput, 
  PackageWithDetails,
  PaginationQuery,
  PaginatedResponse,
  TrackingLog,
} from '@cargo/shared';
import { createTrackingLog } from './tracking.service.js';

/**
 * Create a new package
 */
export async function createPackage(
  userId: string,
  input: PackageCreateInput
): Promise<Package> {
  const pkg = await prisma.package.create({
    data: {
      userId,
      externalTrackingNumber: input.externalTrackingNumber,
      courier: input.courier,
      description: input.description,
      weight: input.weight,
      status: PackageStatus.CREATED,
    },
  });

  // Create initial tracking log
  await createTrackingLog({
    entityType: EntityType.PACKAGE,
    entityId: pkg.id,
    status: PackageStatus.CREATED,
    description: 'Package registered in system',
  });

  return mapPackage(pkg);
}

/**
 * Get package by ID
 */
export async function getPackageById(
  packageId: string,
  userId?: string
): Promise<PackageWithDetails> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
    include: {
      user: {
        select: { id: true, email: true, firstName: true, lastName: true },
      },
      masterShipment: true,
      trackingLogs: {
        where: { entityType: EntityType.PACKAGE },
        orderBy: { timestamp: 'desc' },
      },
    },
  });

  if (!pkg) {
    throw new NotFoundError('Package not found');
  }

  // If userId provided, verify ownership
  if (userId && pkg.userId !== userId) {
    throw new NotFoundError('Package not found');
  }

  return mapPackageWithDetails(pkg);
}

/**
 * Get packages by user ID
 */
export async function getPackagesByUserId(
  userId: string,
  pagination: PaginationQuery
): Promise<PaginatedResponse<Package>> {
  const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const skip = (page - 1) * limit;

  const [packages, total] = await Promise.all([
    prisma.package.findMany({
      where: { userId },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
      include: {
        masterShipment: {
          select: { id: true, truckCode: true, status: true },
        },
      },
    }),
    prisma.package.count({ where: { userId } }),
  ]);

  return {
    success: true,
    data: packages.map(mapPackage),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get all packages (admin)
 */
export async function getAllPackages(
  pagination: PaginationQuery,
  filters?: { status?: PackageStatus; masterShipmentId?: string }
): Promise<PaginatedResponse<PackageWithDetails>> {
  const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (filters?.status) where.status = filters.status;
  if (filters?.masterShipmentId) where.masterShipmentId = filters.masterShipmentId;

  const [packages, total] = await Promise.all([
    prisma.package.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        masterShipment: true,
      },
    }),
    prisma.package.count({ where }),
  ]);

  return {
    success: true,
    data: packages.map(mapPackageWithDetails),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Update package (user - limited fields)
 */
export async function updatePackageByUser(
  packageId: string,
  userId: string,
  input: Pick<PackageUpdateInput, 'description'>
): Promise<Package> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
  });

  if (!pkg || pkg.userId !== userId) {
    throw new NotFoundError('Package not found');
  }

  const updated = await prisma.package.update({
    where: { id: packageId },
    data: {
      description: input.description,
    },
  });

  return mapPackage(updated);
}

/**
 * Update package status (admin)
 */
export async function updatePackageStatus(
  packageId: string,
  status: PackageStatus,
  description?: string,
  adminId?: string
): Promise<Package> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
  });

  if (!pkg) {
    throw new NotFoundError('Package not found');
  }

  const updateData: Record<string, unknown> = { status };

  // Set warehouse received timestamp if transitioning to WAREHOUSE_RECEIVED
  if (status === PackageStatus.WAREHOUSE_RECEIVED && !pkg.warehouseReceivedAt) {
    updateData.warehouseReceivedAt = new Date();
  }

  const updated = await prisma.package.update({
    where: { id: packageId },
    data: updateData,
  });

  // Create tracking log
  await createTrackingLog({
    entityType: EntityType.PACKAGE,
    entityId: packageId,
    status,
    description: description || PACKAGE_STATUS_LABELS[status],
    metadata: adminId ? { updatedBy: adminId } : undefined,
  });

  return mapPackage(updated);
}

/**
 * Mark package as received at warehouse
 */
export async function markPackageAsReceived(
  packageId: string,
  adminId: string
): Promise<Package> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
  });

  if (!pkg) {
    throw new NotFoundError('Package not found');
  }

  if (!isPreWarehouseStatus(pkg.status as PackageStatus)) {
    throw new BadRequestError('Package is already past warehouse stage');
  }

  const updated = await prisma.package.update({
    where: { id: packageId },
    data: {
      status: PackageStatus.WAREHOUSE_RECEIVED,
      warehouseReceivedAt: new Date(),
    },
  });

  await createTrackingLog({
    entityType: EntityType.PACKAGE,
    entityId: packageId,
    status: PackageStatus.WAREHOUSE_RECEIVED,
    description: 'Package received at warehouse',
    location: 'China Warehouse',
    metadata: { adminId },
  });

  return mapPackage(updated);
}

/**
 * Assign packages to master shipment
 */
export async function assignPackagesToShipment(
  packageIds: string[],
  masterShipmentId: string
): Promise<{ updatedCount: number; failedIds: string[] }> {
  // Verify master shipment exists
  const shipment = await prisma.masterShipment.findUnique({
    where: { id: masterShipmentId },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  // Get packages and validate
  const packages = await prisma.package.findMany({
    where: { id: { in: packageIds } },
  });

  const validPackageIds: string[] = [];
  const failedIds: string[] = [];

  for (const pkg of packages) {
    if (canAssignToMasterShipment(pkg.status as PackageStatus)) {
      validPackageIds.push(pkg.id);
    } else {
      failedIds.push(pkg.id);
    }
  }

  // Check for packages not found
  const foundIds = packages.map((p: { id: string }) => p.id);
  for (const id of packageIds) {
    if (!foundIds.includes(id)) {
      failedIds.push(id);
    }
  }

  if (validPackageIds.length === 0) {
    return { updatedCount: 0, failedIds };
  }

  // Update packages
  await prisma.package.updateMany({
    where: { id: { in: validPackageIds } },
    data: {
      masterShipmentId,
      status: PackageStatus.LOADED_ON_TRUCK,
    },
  });

  // Create tracking logs for each package
  await Promise.all(
    validPackageIds.map((id) =>
      createTrackingLog({
        entityType: EntityType.PACKAGE,
        entityId: id,
        status: PackageStatus.LOADED_ON_TRUCK,
        description: `Loaded onto truck ${shipment.truckCode}`,
      })
    )
  );

  return {
    updatedCount: validPackageIds.length,
    failedIds,
  };
}

/**
 * Get packages at warehouse (ready for loading)
 */
export async function getWarehousePackages(): Promise<Package[]> {
  const packages = await prisma.package.findMany({
    where: { status: PackageStatus.WAREHOUSE_RECEIVED },
    orderBy: { warehouseReceivedAt: 'asc' },
    include: {
      user: {
        select: { id: true, email: true, firstName: true, lastName: true },
      },
    },
  });

  return packages.map(mapPackage);
}

/**
 * Search packages by tracking number
 */
export async function searchPackagesByTrackingNumber(
  trackingNumber: string,
  userId?: string
): Promise<Package[]> {
  const where: Record<string, unknown> = {
    externalTrackingNumber: {
      contains: trackingNumber,
      mode: 'insensitive',
    },
  };

  if (userId) {
    where.userId = userId;
  }

  const packages = await prisma.package.findMany({
    where,
    take: 10,
    include: {
      masterShipment: {
        select: { id: true, truckCode: true, status: true },
      },
    },
  });

  return packages.map(mapPackage);
}

/**
 * Delete package (user can only delete CREATED packages)
 */
export async function deletePackage(
  packageId: string,
  userId: string
): Promise<void> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
  });

  if (!pkg || pkg.userId !== userId) {
    throw new NotFoundError('Package not found');
  }

  if (pkg.status !== PackageStatus.CREATED) {
    throw new BadRequestError('Can only delete packages that have not been shipped');
  }

  await prisma.package.delete({
    where: { id: packageId },
  });
}

// Mapper functions
function mapPackage(pkg: Record<string, unknown>): Package {
  return {
    id: pkg.id as string,
    userId: pkg.userId as string,
    externalTrackingNumber: pkg.externalTrackingNumber as string,
    courier: pkg.courier as CourierProvider,
    description: pkg.description as string | undefined,
    weight: pkg.weight as number | undefined,
    status: pkg.status as PackageStatus,
    warehouseReceivedAt: pkg.warehouseReceivedAt as Date | undefined,
    masterShipmentId: pkg.masterShipmentId as string | undefined,
    createdAt: pkg.createdAt as Date,
    updatedAt: pkg.updatedAt as Date,
  };
}

function mapPackageWithDetails(pkg: Record<string, unknown>): PackageWithDetails {
  const base = mapPackage(pkg);
  return {
    ...base,
    user: pkg.user as PackageWithDetails['user'],
    masterShipment: pkg.masterShipment as PackageWithDetails['masterShipment'],
    trackingLogs: (pkg.trackingLogs as TrackingLog[]) || [],
  };
}
