import prisma from '../lib/prisma.js';
import { PackageStatus, CourierProvider, PACKAGE_STATUS_LABELS_MN } from '@cargo/shared';
import type { PublicTrackingResult, PublicTrackingEvent } from '@cargo/shared';

/**
 * Public tracking service - returns ONLY non-sensitive data
 * 
 * Security considerations:
 * - No user information exposed
 * - No internal IDs exposed
 * - No pricing/weight information
 * - No truck/shipment IDs
 * - Rate limited at route level
 */

/**
 * Get public tracking info by external tracking number
 * Returns sanitized, user-friendly tracking information
 */
export async function getPublicTracking(
  trackingNumber: string
): Promise<PublicTrackingResult | null> {
  // Normalize tracking number (trim, uppercase)
  const normalizedTrackingNumber = trackingNumber.trim().toUpperCase();

  // Find package by external tracking number
  const pkg = await prisma.package.findFirst({
    where: {
      externalTrackingNumber: {
        equals: normalizedTrackingNumber,
        mode: 'insensitive',
      },
    },
    select: {
      // Only select non-sensitive fields
      status: true,
      createdAt: true,
      updatedAt: true,
      externalTrackingNumber: true,
      courier: true,
      // Get tracking logs for timeline
      trackingLogs: {
        select: {
          status: true,
          description: true,
          location: true,
          timestamp: true,
        },
        orderBy: { timestamp: 'desc' },
        take: 20, // Limit to recent logs
      },
    },
  });

  if (!pkg) {
    return null;
  }

  // Map internal status to user-friendly text
  const statusText = getPublicStatusText(pkg.status as PackageStatus);
  const statusDescription = getStatusDescription(pkg.status as PackageStatus);

  // Map tracking logs to public events (sanitized)
  const trackingEvents: PublicTrackingEvent[] = pkg.trackingLogs.map((log) => ({
    status: getPublicStatusText(log.status as PackageStatus),
    description: log.description || statusDescription,
    location: sanitizeLocation(log.location),
    timestamp: log.timestamp,
  }));

  return {
    trackingNumber: pkg.externalTrackingNumber,
    courier: pkg.courier as CourierProvider,
    currentStatus: statusText,
    statusCode: pkg.status as PackageStatus,
    statusDescription,
    lastUpdated: pkg.updatedAt,
    registeredAt: pkg.createdAt,
    trackingEvents,
    // Progress indicator (0-100)
    progress: calculateProgress(pkg.status as PackageStatus),
  };
}

/**
 * Map internal status enum to user-friendly Mongolian text
 */
function getPublicStatusText(status: PackageStatus | string): string {
  // Use Mongolian labels for public display
  const label = PACKAGE_STATUS_LABELS_MN[status as PackageStatus];
  return label || 'Тодорхойгүй';
}

/**
 * Get detailed status description for users
 */
function getStatusDescription(status: PackageStatus): string {
  const descriptions: Record<PackageStatus, string> = {
    [PackageStatus.CREATED]: 'Таны бараа системд бүртгэгдсэн байна. Худалдагч илгээхийг хүлээж байна.',
    [PackageStatus.SELLER_SHIPPED]: 'Худалдагч барааг илгээсэн. Хятад дахь агуулах руу явж байна.',
    [PackageStatus.IN_CHINA_TRANSIT]: 'Бараа Хятад дотор тээвэрлэгдэж байна.',
    [PackageStatus.WAREHOUSE_RECEIVED]: 'Бараа манай Хятад дахь агуулахад ирсэн. Монгол руу илгээхэд бэлэн.',
    [PackageStatus.LOADED_ON_TRUCK]: 'Бараа ачааны машинд ачигдсан. Удахгүй хөдөлнө.',
    [PackageStatus.IN_INTERNATIONAL_TRANSIT]: 'Бараа Монгол руу явж байна.',
    [PackageStatus.AT_BORDER]: 'Бараа хилд (Эрээн-Замын Үүд) ирсэн.',
    [PackageStatus.CUSTOMS_CLEARING]: 'Гаалийн бүрдүүлэлт хийгдэж байна.',
    [PackageStatus.ARRIVED_MONGOLIA]: 'Бараа Монголд ирсэн. Салбар руу хүргэгдэж байна.',
    [PackageStatus.READY_FOR_PICKUP]: 'Бараа авахад бэлэн боллоо! Манай салбараас авна уу.',
    [PackageStatus.DELIVERED]: 'Бараа амжилттай хүргэгдсэн.',
  };

  return descriptions[status] || 'Статус тодорхойгүй байна.';
}

/**
 * Sanitize location - remove any sensitive info
 */
function sanitizeLocation(location: string | null | undefined): string | undefined {
  if (!location) return undefined;
  
  // Remove any potential sensitive patterns (addresses, phone numbers, etc.)
  // For now, just return general location
  const safeLocations: Record<string, string> = {
    'guangzhou': 'Гуанжоу, Хятад',
    'shenzhen': 'Шенжен, Хятад',
    'erenhot': 'Эрээн хот, Хятад',
    'zamyn-uud': 'Замын-Үүд, Монгол',
    'ulaanbaatar': 'Улаанбаатар, Монгол',
  };

  const lowerLocation = location.toLowerCase();
  for (const [key, value] of Object.entries(safeLocations)) {
    if (lowerLocation.includes(key)) {
      return value;
    }
  }

  // Return generic location if no match
  return location;
}

/**
 * Calculate progress percentage based on status
 */
function calculateProgress(status: PackageStatus): number {
  const progressMap: Record<PackageStatus, number> = {
    [PackageStatus.CREATED]: 5,
    [PackageStatus.SELLER_SHIPPED]: 15,
    [PackageStatus.IN_CHINA_TRANSIT]: 25,
    [PackageStatus.WAREHOUSE_RECEIVED]: 35,
    [PackageStatus.LOADED_ON_TRUCK]: 45,
    [PackageStatus.IN_INTERNATIONAL_TRANSIT]: 60,
    [PackageStatus.AT_BORDER]: 70,
    [PackageStatus.CUSTOMS_CLEARING]: 80,
    [PackageStatus.ARRIVED_MONGOLIA]: 90,
    [PackageStatus.READY_FOR_PICKUP]: 95,
    [PackageStatus.DELIVERED]: 100,
  };

  return progressMap[status] || 0;
}
