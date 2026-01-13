import prisma from '../lib/prisma.js';
import { PackageStatus, MasterShipmentStatus } from '@cargo/shared';
import type { DashboardStats, AdminDashboardStats } from '@cargo/shared';

/**
 * Get dashboard stats for a user
 */
export async function getUserDashboardStats(userId: string): Promise<DashboardStats> {
  const [
    totalPackages,
    packagesInTransit,
    packagesDelivered,
    pendingPickup,
    activeMasterShipments,
  ] = await Promise.all([
    prisma.package.count({ where: { userId } }),
    prisma.package.count({
      where: {
        userId,
        status: {
          in: [
            PackageStatus.IN_CHINA_TRANSIT,
            PackageStatus.LOADED_ON_TRUCK,
            PackageStatus.IN_INTERNATIONAL_TRANSIT,
            PackageStatus.AT_BORDER,
            PackageStatus.CUSTOMS_CLEARING,
          ],
        },
      },
    }),
    prisma.package.count({
      where: { userId, status: PackageStatus.DELIVERED },
    }),
    prisma.package.count({
      where: { userId, status: PackageStatus.READY_FOR_PICKUP },
    }),
    prisma.masterShipment.count({
      where: {
        packages: { some: { userId } },
        status: { notIn: [MasterShipmentStatus.UNLOADED] },
      },
    }),
  ]);

  return {
    totalPackages,
    packagesInTransit,
    packagesDelivered,
    pendingPickup,
    activeMasterShipments,
  };
}

/**
 * Get admin dashboard stats
 */
export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [
    totalPackages,
    packagesInTransit,
    packagesDelivered,
    pendingPickup,
    activeMasterShipments,
    totalUsers,
    warehousePackages,
    packagesToday,
    shipmentsThisWeek,
  ] = await Promise.all([
    prisma.package.count(),
    prisma.package.count({
      where: {
        status: {
          in: [
            PackageStatus.IN_CHINA_TRANSIT,
            PackageStatus.LOADED_ON_TRUCK,
            PackageStatus.IN_INTERNATIONAL_TRANSIT,
            PackageStatus.AT_BORDER,
            PackageStatus.CUSTOMS_CLEARING,
          ],
        },
      },
    }),
    prisma.package.count({
      where: { status: PackageStatus.DELIVERED },
    }),
    prisma.package.count({
      where: { status: PackageStatus.READY_FOR_PICKUP },
    }),
    prisma.masterShipment.count({
      where: { status: { notIn: [MasterShipmentStatus.UNLOADED] } },
    }),
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.package.count({
      where: { status: PackageStatus.WAREHOUSE_RECEIVED },
    }),
    prisma.package.count({
      where: { createdAt: { gte: today } },
    }),
    prisma.masterShipment.count({
      where: { createdAt: { gte: weekAgo } },
    }),
  ]);

  return {
    totalPackages,
    packagesInTransit,
    packagesDelivered,
    pendingPickup,
    activeMasterShipments,
    totalUsers,
    warehousePackages,
    packagesToday,
    shipmentsThisWeek,
  };
}
