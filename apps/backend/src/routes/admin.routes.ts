import { Router } from 'express';
import { validate, asyncHandler } from '../middleware/index.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  updatePackageStatusSchema,
  createMasterShipmentSchema,
  updateMasterShipmentSchema,
  updateMasterShipmentStatusSchema,
  bulkAssignPackagesSchema,
  packageFilterSchema,
  shipmentFilterSchema,
} from './schemas.js';
import {
  getAllPackages,
  getPackageById,
  updatePackageStatus,
  markPackageAsReceived,
  assignPackagesToShipment,
  getWarehousePackages,
  searchPackagesByTrackingNumber,
} from '../services/package.service.js';
import {
  createMasterShipment,
  getMasterShipmentById,
  getAllMasterShipments,
  getActiveShipments,
  updateMasterShipment,
  updateMasterShipmentStatus,
  removePackageFromShipment,
  deleteMasterShipment,
} from '../services/master-shipment.service.js';
import { getAdminDashboardStats } from '../services/stats.service.js';
import prisma from '../lib/prisma.js';

const router: Router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ============================================
// Dashboard
// ============================================

/**
 * GET /api/v1/admin/stats
 * Get admin dashboard statistics
 */
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const stats = await getAdminDashboardStats();
    res.json({
      success: true,
      data: stats,
    });
  })
);

// ============================================
// Package Management
// ============================================

/**
 * GET /api/v1/admin/packages
 * Get all packages with filters
 */
router.get(
  '/packages',
  validate(packageFilterSchema, 'query'),
  asyncHandler(async (req, res) => {
    const { status, masterShipmentId, ...pagination } = req.query;
    const result = await getAllPackages(pagination, { 
      status: status as any, 
      masterShipmentId: masterShipmentId as string 
    });
    res.json(result);
  })
);

/**
 * GET /api/v1/admin/packages/warehouse
 * Get packages at warehouse (ready for loading)
 */
router.get(
  '/packages/warehouse',
  asyncHandler(async (req, res) => {
    const packages = await getWarehousePackages();
    res.json({
      success: true,
      data: packages,
    });
  })
);

/**
 * GET /api/v1/admin/packages/search
 * Search packages by tracking number
 */
router.get(
  '/packages/search',
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
      return;
    }
    const packages = await searchPackagesByTrackingNumber(q);
    res.json({
      success: true,
      data: packages,
    });
  })
);

/**
 * GET /api/v1/admin/packages/:id
 * Get package details
 */
router.get(
  '/packages/:id',
  asyncHandler(async (req, res) => {
    const pkg = await getPackageById(req.params.id);
    res.json({
      success: true,
      data: pkg,
    });
  })
);

/**
 * PATCH /api/v1/admin/packages/:id/status
 * Update package status
 */
router.patch(
  '/packages/:id/status',
  validate(updatePackageStatusSchema),
  asyncHandler(async (req, res) => {
    const pkg = await updatePackageStatus(
      req.params.id,
      req.body.status,
      req.body.description,
      req.user!.userId
    );
    res.json({
      success: true,
      data: pkg,
      message: 'Package status updated',
    });
  })
);

/**
 * POST /api/v1/admin/packages/:id/receive
 * Mark package as received at warehouse
 */
router.post(
  '/packages/:id/receive',
  asyncHandler(async (req, res) => {
    const pkg = await markPackageAsReceived(req.params.id, req.user!.userId);
    res.json({
      success: true,
      data: pkg,
      message: 'Package marked as received',
    });
  })
);

/**
 * POST /api/v1/admin/packages/bulk-assign
 * Assign multiple packages to a master shipment
 */
router.post(
  '/packages/bulk-assign',
  validate(bulkAssignPackagesSchema),
  asyncHandler(async (req, res) => {
    const result = await assignPackagesToShipment(
      req.body.packageIds,
      req.body.masterShipmentId
    );
    res.json({
      success: true,
      data: result,
      message: `${result.updatedCount} packages assigned to shipment`,
    });
  })
);

// ============================================
// Master Shipment Management
// ============================================

/**
 * GET /api/v1/admin/shipments
 * Get all master shipments
 */
router.get(
  '/shipments',
  validate(shipmentFilterSchema, 'query'),
  asyncHandler(async (req, res) => {
    const { status, ...pagination } = req.query;
    const result = await getAllMasterShipments(pagination, { 
      status: status as any 
    });
    res.json(result);
  })
);

/**
 * GET /api/v1/admin/shipments/active
 * Get active shipments
 */
router.get(
  '/shipments/active',
  asyncHandler(async (req, res) => {
    const shipments = await getActiveShipments();
    res.json({
      success: true,
      data: shipments,
    });
  })
);

/**
 * POST /api/v1/admin/shipments
 * Create a new master shipment
 */
router.post(
  '/shipments',
  validate(createMasterShipmentSchema),
  asyncHandler(async (req, res) => {
    const shipment = await createMasterShipment(req.body);
    res.status(201).json({
      success: true,
      data: shipment,
      message: 'Master shipment created',
    });
  })
);

/**
 * GET /api/v1/admin/shipments/:id
 * Get master shipment details with packages
 */
router.get(
  '/shipments/:id',
  asyncHandler(async (req, res) => {
    const shipment = await getMasterShipmentById(req.params.id);
    res.json({
      success: true,
      data: shipment,
    });
  })
);

/**
 * PATCH /api/v1/admin/shipments/:id
 * Update master shipment details
 */
router.patch(
  '/shipments/:id',
  validate(updateMasterShipmentSchema),
  asyncHandler(async (req, res) => {
    const shipment = await updateMasterShipment(req.params.id, req.body);
    res.json({
      success: true,
      data: shipment,
      message: 'Shipment updated',
    });
  })
);

/**
 * PATCH /api/v1/admin/shipments/:id/status
 * Update master shipment status (propagates to packages)
 */
router.patch(
  '/shipments/:id/status',
  validate(updateMasterShipmentStatusSchema),
  asyncHandler(async (req, res) => {
    const shipment = await updateMasterShipmentStatus(
      req.params.id,
      req.body.status,
      req.body.description,
      req.body.location
    );
    res.json({
      success: true,
      data: shipment,
      message: 'Shipment status updated and propagated to all packages',
    });
  })
);

/**
 * DELETE /api/v1/admin/shipments/:id/packages/:packageId
 * Remove package from shipment
 */
router.delete(
  '/shipments/:id/packages/:packageId',
  asyncHandler(async (req, res) => {
    await removePackageFromShipment(req.params.id, req.params.packageId);
    res.json({
      success: true,
      message: 'Package removed from shipment',
    });
  })
);

/**
 * DELETE /api/v1/admin/shipments/:id
 * Delete master shipment
 */
router.delete(
  '/shipments/:id',
  asyncHandler(async (req, res) => {
    await deleteMasterShipment(req.params.id);
    res.json({
      success: true,
      message: 'Shipment deleted',
    });
  })
);

// ============================================
// User Management
// ============================================

/**
 * GET /api/v1/admin/users
 * Get all users
 */
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      where: { role: 'USER' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { packages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      data: users,
    });
  })
);

export default router;
