import { z } from 'zod';
import { CourierProvider, PackageStatus, MasterShipmentStatus, ShippingRoute } from '@cargo/shared';

// Auth schemas
export const registerSchema = z.object({
  phone: z.string().regex(/^[0-9]{8}$/, '8 оронтой дугаар оруулна уу'),
  password: z.string().min(6, 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой'),
});

export const loginSchema = z.object({
  phone: z.string().regex(/^[0-9]{8}$/, '8 оронтой дугаар оруулна уу'),
  password: z.string().min(1, 'Нууц үг оруулна уу'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

// Package schemas
export const createPackageSchema = z.object({
  externalTrackingNumber: z
    .string()
    .min(8, 'Tracking number must be at least 8 characters')
    .max(30, 'Tracking number must be at most 30 characters'),
  courier: z.nativeEnum(CourierProvider),
  description: z.string().optional(),
  weight: z.number().positive().optional(),
});

export const updatePackageSchema = z.object({
  description: z.string().optional(),
});

export const updatePackageStatusSchema = z.object({
  status: z.nativeEnum(PackageStatus),
  description: z.string().optional(),
});

// Master Shipment schemas
export const createMasterShipmentSchema = z.object({
  truckCode: z
    .string()
    .regex(/^[A-Z]{2,3}-\d{4,6}$/, 'Invalid truck code format (e.g., MN-12345)'),
  route: z.nativeEnum(ShippingRoute),
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  estimatedDeparture: z.coerce.date().optional(),
  estimatedArrival: z.coerce.date().optional(),
  notes: z.string().optional(),
});

export const updateMasterShipmentSchema = z.object({
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  estimatedDeparture: z.coerce.date().optional(),
  estimatedArrival: z.coerce.date().optional(),
  notes: z.string().optional(),
});

export const updateMasterShipmentStatusSchema = z.object({
  status: z.nativeEnum(MasterShipmentStatus),
  description: z.string().optional(),
  location: z.string().optional(),
});

// Bulk operations
export const bulkAssignPackagesSchema = z.object({
  packageIds: z.array(z.string().cuid()).min(1, 'At least one package is required'),
  masterShipmentId: z.string().cuid(),
});

// Query schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const packageFilterSchema = paginationSchema.extend({
  status: z.nativeEnum(PackageStatus).optional(),
  masterShipmentId: z.string().cuid().optional(),
});

export const shipmentFilterSchema = paginationSchema.extend({
  status: z.nativeEnum(MasterShipmentStatus).optional(),
});

// Announcement schemas
export const createAnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  isActive: z.boolean().optional(),
});

export const updateAnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  content: z.string().min(1, 'Content is required').optional(),
  isActive: z.boolean().optional(),
});
