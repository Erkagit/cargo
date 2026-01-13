import prisma from '../lib/prisma.js';
import { EntityType } from '@cargo/shared';
import type { TrackingLog, TrackingLogCreateInput } from '@cargo/shared';

/**
 * Create a tracking log entry
 */
export async function createTrackingLog(
  input: TrackingLogCreateInput
): Promise<TrackingLog> {
  const log = await prisma.trackingLog.create({
    data: {
      entityType: input.entityType,
      entityId: input.entityId,
      status: input.status,
      description: input.description,
      location: input.location,
      metadata: input.metadata as object,
      timestamp: new Date(),
    },
  });

  return mapTrackingLog(log);
}

/**
 * Get tracking logs for an entity
 */
export async function getTrackingLogs(
  entityType: EntityType,
  entityId: string
): Promise<TrackingLog[]> {
  const logs = await prisma.trackingLog.findMany({
    where: {
      entityType,
      entityId,
    },
    orderBy: { timestamp: 'desc' },
  });

  return logs.map(mapTrackingLog);
}

/**
 * Get combined tracking timeline for a package
 * Includes both package-specific logs and master shipment logs if assigned
 */
export async function getPackageTimeline(packageId: string): Promise<TrackingLog[]> {
  const pkg = await prisma.package.findUnique({
    where: { id: packageId },
    select: { masterShipmentId: true },
  });

  const conditions = [
    { entityType: EntityType.PACKAGE, entityId: packageId },
  ];

  // Include master shipment logs if package is assigned
  if (pkg?.masterShipmentId) {
    conditions.push({
      entityType: EntityType.MASTER_SHIPMENT,
      entityId: pkg.masterShipmentId,
    });
  }

  const logs = await prisma.trackingLog.findMany({
    where: { OR: conditions },
    orderBy: { timestamp: 'desc' },
  });

  return logs.map(mapTrackingLog);
}

// Mapper function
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
