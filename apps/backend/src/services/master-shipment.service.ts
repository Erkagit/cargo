import prisma from '../lib/prisma.js';
import { NotFoundError, BadRequestError } from '../middleware/error.js';
import {
  MasterShipmentStatus,
  PackageStatus,
  EntityType,
  ShippingRoute,
  CourierProvider,
  derivePackageStatusFromMaster,
  shouldPropagateToPackages,
  MASTER_SHIPMENT_STATUS_LABELS,
} from '@cargo/shared';
import type {
  MasterShipment,
  MasterShipmentCreateInput,
  MasterShipmentUpdateInput,
  MasterShipmentWithPackages,
  PaginationQuery,
  PaginatedResponse,
  Package,
  TrackingLog,
} from '@cargo/shared';
import { createTrackingLog } from './tracking.service.js';

/**
 * Create a new master shipment
 */
export async function createMasterShipment(
  input: MasterShipmentCreateInput
): Promise<MasterShipment> {
  const shipment = await prisma.masterShipment.create({
    data: {
      truckCode: input.truckCode,
      route: input.route,
      driverName: input.driverName,
      driverPhone: input.driverPhone,
      estimatedDeparture: input.estimatedDeparture,
      estimatedArrival: input.estimatedArrival,
      notes: input.notes,
      status: MasterShipmentStatus.CREATED,
    },
  });

  await createTrackingLog({
    entityType: EntityType.MASTER_SHIPMENT,
    entityId: shipment.id,
    status: MasterShipmentStatus.CREATED,
    description: 'Master shipment created',
  });

  return mapMasterShipment(shipment);
}

/**
 * Get master shipment by ID
 */
export async function getMasterShipmentById(
  shipmentId: string
): Promise<MasterShipmentWithPackages> {
  const shipment = await prisma.masterShipment.findUnique({
    where: { id: shipmentId },
    include: {
      packages: {
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
      },
      trackingLogs: {
        where: { entityType: EntityType.MASTER_SHIPMENT },
        orderBy: { timestamp: 'desc' },
      },
    },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  return {
    ...mapMasterShipment(shipment),
    packages: shipment.packages.map((p: unknown) => mapPackage(p as Record<string, unknown>)),
    packageCount: shipment.packages.length,
    trackingLogs: shipment.trackingLogs.map((l: unknown) => mapTrackingLog(l as Record<string, unknown>)),
  };
}

/**
 * Get master shipment by truck code
 */
export async function getMasterShipmentByTruckCode(
  truckCode: string
): Promise<MasterShipmentWithPackages> {
  const shipment = await prisma.masterShipment.findUnique({
    where: { truckCode },
    include: {
      packages: true,
      trackingLogs: {
        where: { entityType: EntityType.MASTER_SHIPMENT },
        orderBy: { timestamp: 'desc' },
      },
    },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  return {
    ...mapMasterShipment(shipment),
    packages: shipment.packages.map((p: unknown) => mapPackage(p as Record<string, unknown>)),
    packageCount: shipment.packages.length,
    trackingLogs: shipment.trackingLogs.map((l: unknown) => mapTrackingLog(l as Record<string, unknown>)),
  };
}

/**
 * Get all master shipments
 */
export async function getAllMasterShipments(
  pagination: PaginationQuery,
  filters?: { status?: MasterShipmentStatus }
): Promise<PaginatedResponse<MasterShipmentWithPackages>> {
  const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (filters?.status) where.status = filters.status;

  const [shipments, total] = await Promise.all([
    prisma.masterShipment.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
      include: {
        _count: { select: { packages: true } },
      },
    }),
    prisma.masterShipment.count({ where }),
  ]);

  return {
    success: true,
    data: shipments.map((s: typeof shipments[number]) => ({
      ...mapMasterShipment(s),
      packageCount: s._count.packages,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get active shipments (not yet unloaded)
 */
export async function getActiveShipments(): Promise<MasterShipmentWithPackages[]> {
  const shipments = await prisma.masterShipment.findMany({
    where: {
      status: {
        notIn: [MasterShipmentStatus.UNLOADED],
      },
    },
    include: {
      _count: { select: { packages: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return shipments.map((s: typeof shipments[number]) => ({
    ...mapMasterShipment(s),
    packageCount: s._count.packages,
  }));
}

/**
 * Update master shipment details
 */
export async function updateMasterShipment(
  shipmentId: string,
  input: MasterShipmentUpdateInput
): Promise<MasterShipment> {
  const shipment = await prisma.masterShipment.findUnique({
    where: { id: shipmentId },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  const updated = await prisma.masterShipment.update({
    where: { id: shipmentId },
    data: {
      driverName: input.driverName,
      driverPhone: input.driverPhone,
      estimatedDeparture: input.estimatedDeparture,
      estimatedArrival: input.estimatedArrival,
      notes: input.notes,
    },
  });

  return mapMasterShipment(updated);
}

/**
 * Update master shipment status
 * This is the CRITICAL function that propagates status to all packages
 */
export async function updateMasterShipmentStatus(
  shipmentId: string,
  newStatus: MasterShipmentStatus,
  description?: string,
  location?: string
): Promise<MasterShipmentWithPackages> {
  const shipment = await prisma.masterShipment.findUnique({
    where: { id: shipmentId },
    include: { packages: true },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  // Prepare update data
  const updateData: Record<string, unknown> = { status: newStatus };

  // Set timestamps based on status
  if (newStatus === MasterShipmentStatus.DEPARTED && !shipment.departedAt) {
    updateData.departedAt = new Date();
  }
  if (newStatus === MasterShipmentStatus.ARRIVED && !shipment.arrivedAt) {
    updateData.arrivedAt = new Date();
  }

  // Update the master shipment
  const updated = await prisma.masterShipment.update({
    where: { id: shipmentId },
    data: updateData,
    include: { packages: true },
  });

  // Create tracking log for master shipment
  await createTrackingLog({
    entityType: EntityType.MASTER_SHIPMENT,
    entityId: shipmentId,
    status: newStatus,
    description: description || MASTER_SHIPMENT_STATUS_LABELS[newStatus],
    location,
  });

  // CRITICAL: Propagate status to all linked packages
  if (shouldPropagateToPackages(newStatus) && shipment.packages.length > 0) {
    const derivedPackageStatus = derivePackageStatusFromMaster(newStatus);

    // Update all packages
    await prisma.package.updateMany({
      where: { masterShipmentId: shipmentId },
      data: { status: derivedPackageStatus },
    });

    // Create tracking logs for each package
    const statusDescription = `Status updated via master shipment ${shipment.truckCode}`;
    await Promise.all(
      shipment.packages.map((pkg: typeof shipment.packages[number]) =>
        createTrackingLog({
          entityType: EntityType.PACKAGE,
          entityId: pkg.id,
          status: derivedPackageStatus,
          description: statusDescription,
          location,
          metadata: { masterShipmentId: shipmentId, truckCode: shipment.truckCode },
        })
      )
    );
  }

  // Get updated packages
  const updatedPackages = await prisma.package.findMany({
    where: { masterShipmentId: shipmentId },
  });

  return {
    ...mapMasterShipment(updated),
    packages: updatedPackages.map((p: unknown) => mapPackage(p as Record<string, unknown>)),
    packageCount: updatedPackages.length,
  };
}

/**
 * Remove package from master shipment
 */
export async function removePackageFromShipment(
  shipmentId: string,
  packageId: string
): Promise<void> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
  });

  if (!pkg || pkg.masterShipmentId !== shipmentId) {
    throw new NotFoundError('Package not found in this shipment');
  }

  const shipment = await prisma.masterShipment.findUnique({
    where: { id: shipmentId },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  // Can only remove if shipment hasn't departed yet
  const nonRemovableStatuses = [
    MasterShipmentStatus.DEPARTED,
    MasterShipmentStatus.AT_BORDER,
    MasterShipmentStatus.CUSTOMS_CLEARING,
    MasterShipmentStatus.IN_TRANSIT,
    MasterShipmentStatus.ARRIVED,
    MasterShipmentStatus.UNLOADING,
    MasterShipmentStatus.UNLOADED,
  ];

  if (nonRemovableStatuses.includes(shipment.status as MasterShipmentStatus)) {
    throw new BadRequestError('Cannot remove package from a shipment that has departed');
  }

  await prisma.package.update({
    where: { id: packageId },
    data: {
      masterShipmentId: null,
      status: PackageStatus.WAREHOUSE_RECEIVED,
    },
  });

  await createTrackingLog({
    entityType: EntityType.PACKAGE,
    entityId: packageId,
    status: PackageStatus.WAREHOUSE_RECEIVED,
    description: `Removed from shipment ${shipment.truckCode}`,
  });
}

/**
 * Delete master shipment (only if no packages and not departed)
 */
export async function deleteMasterShipment(shipmentId: string): Promise<void> {
  const shipment = await prisma.masterShipment.findUnique({
    where: { id: shipmentId },
    include: { _count: { select: { packages: true } } },
  });

  if (!shipment) {
    throw new NotFoundError('Master shipment not found');
  }

  if (shipment._count.packages > 0) {
    throw new BadRequestError('Cannot delete shipment with packages assigned');
  }

  if (shipment.status !== MasterShipmentStatus.CREATED) {
    throw new BadRequestError('Can only delete shipments in CREATED status');
  }

  await prisma.masterShipment.delete({
    where: { id: shipmentId },
  });
}

// Mapper function
function mapMasterShipment(shipment: Record<string, unknown>): MasterShipment {
  return {
    id: shipment.id as string,
    truckCode: shipment.truckCode as string,
    route: shipment.route as ShippingRoute,
    status: shipment.status as MasterShipmentStatus,
    driverName: shipment.driverName as string | undefined,
    driverPhone: shipment.driverPhone as string | undefined,
    estimatedDeparture: shipment.estimatedDeparture as Date | undefined,
    departedAt: shipment.departedAt as Date | undefined,
    estimatedArrival: shipment.estimatedArrival as Date | undefined,
    arrivedAt: shipment.arrivedAt as Date | undefined,
    notes: shipment.notes as string | undefined,
    createdAt: shipment.createdAt as Date,
    updatedAt: shipment.updatedAt as Date,
  };
}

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

function mapTrackingLog(log: Record<string, unknown>): TrackingLog {
  return {
    id: log.id as string,
    entityType: log.entityType as EntityType,
    entityId: log.entityId as string,
    status: log.status as string,
    description: log.description as string | undefined,
    location: log.location as string | undefined,
    metadata: log.metadata as Record<string, unknown> | undefined,
    createdBy: log.createdBy as string | undefined,
    timestamp: log.timestamp as Date,
    createdAt: log.createdAt as Date,
  };
}
