import { CourierProvider, PackageStatus } from '@cargo/shared';
import type { ExternalTrackingResponse, ExternalTrackingEvent } from '@cargo/shared';

/**
 * Mock external courier tracking service
 * In production, this would call actual courier APIs
 */
export async function getExternalTracking(
  trackingNumber: string,
  courier: CourierProvider
): Promise<ExternalTrackingResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  // Generate mock tracking events based on tracking number
  const events = generateMockEvents(trackingNumber, courier);
  const currentStatus = events[0]?.status || 'Unknown';

  return {
    trackingNumber,
    courier,
    events,
    currentStatus,
    lastUpdated: new Date(),
  };
}

/**
 * Generate mock tracking events
 */
function generateMockEvents(
  trackingNumber: string,
  courier: CourierProvider
): ExternalTrackingEvent[] {
  const now = new Date();
  const hash = simpleHash(trackingNumber);
  
  // Determine how many events to show based on hash
  const eventCount = (hash % 4) + 1; // 1-4 events
  
  const allEvents: ExternalTrackingEvent[] = [
    {
      timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      status: 'PICKED_UP',
      description: 'Package picked up from seller',
      location: getRandomCity(courier),
    },
    {
      timestamp: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
      status: 'IN_TRANSIT',
      description: 'Package departed from origin facility',
      location: getRandomCity(courier),
    },
    {
      timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      status: 'IN_TRANSIT',
      description: 'Package arrived at sorting center',
      location: 'Guangzhou Sorting Center',
    },
    {
      timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      status: 'OUT_FOR_DELIVERY',
      description: 'Package out for delivery to warehouse',
      location: 'Guangzhou',
    },
  ];

  // Return subset of events
  return allEvents.slice(0, eventCount).sort(
    (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
  );
}

/**
 * Simple hash function for deterministic mock data
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Get random city based on courier
 */
function getRandomCity(courier: CourierProvider): string {
  const cities: Record<CourierProvider, string[]> = {
    [CourierProvider.SF_EXPRESS]: ['Shenzhen', 'Shanghai', 'Beijing', 'Hangzhou'],
    [CourierProvider.ZTO]: ['Hangzhou', 'Shanghai', 'Guangzhou', 'Wuhan'],
    [CourierProvider.YTO]: ['Shanghai', 'Guangzhou', 'Chengdu', 'Nanjing'],
    [CourierProvider.YUNDA]: ['Shanghai', 'Hangzhou', 'Suzhou', 'Ningbo'],
    [CourierProvider.STO]: ['Shanghai', 'Guangzhou', 'Beijing', 'Xiamen'],
    [CourierProvider.EMS]: ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen'],
    [CourierProvider.JD_LOGISTICS]: ['Beijing', 'Shanghai', 'Guangzhou', 'Wuhan'],
    [CourierProvider.CAINIAO]: ['Hangzhou', 'Shanghai', 'Shenzhen', 'Guangzhou'],
    [CourierProvider.OTHER]: ['Shanghai', 'Guangzhou', 'Beijing', 'Shenzhen'],
  };

  const courierCities = cities[courier] || cities[CourierProvider.OTHER];
  return courierCities[Math.floor(Math.random() * courierCities.length)];
}

/**
 * Map external status to internal package status
 */
export function mapExternalToInternalStatus(externalStatus: string): PackageStatus {
  const mapping: Record<string, PackageStatus> = {
    PICKED_UP: PackageStatus.SELLER_SHIPPED,
    IN_TRANSIT: PackageStatus.IN_CHINA_TRANSIT,
    OUT_FOR_DELIVERY: PackageStatus.IN_CHINA_TRANSIT,
    DELIVERED: PackageStatus.WAREHOUSE_RECEIVED,
  };

  return mapping[externalStatus] || PackageStatus.IN_CHINA_TRANSIT;
}
