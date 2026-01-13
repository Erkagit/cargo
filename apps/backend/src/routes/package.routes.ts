import { Router } from 'express';
import { validate, asyncHandler } from '../middleware/index.js';
import { authenticate } from '../middleware/auth.js';
import { createPackageSchema, updatePackageSchema, paginationSchema } from './schemas.js';
import {
  createPackage,
  getPackageById,
  getPackagesByUserId,
  updatePackageByUser,
  deletePackage,
  searchPackagesByTrackingNumber,
} from '../services/package.service.js';
import { getPackageTimeline } from '../services/tracking.service.js';
import { getExternalTracking } from '../services/courier.service.js';
import { getUserDashboardStats } from '../services/stats.service.js';
import { isPreWarehouseStatus, CourierProvider } from '@cargo/shared';

const router: Router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/packages
 * Get current user's packages
 */
router.get(
  '/',
  validate(paginationSchema, 'query'),
  asyncHandler(async (req, res) => {
    const result = await getPackagesByUserId(req.user!.userId, req.query);
    res.json(result);
  })
);

/**
 * POST /api/v1/packages
 * Create a new package
 */
router.post(
  '/',
  validate(createPackageSchema),
  asyncHandler(async (req, res) => {
    const pkg = await createPackage(req.user!.userId, req.body);
    res.status(201).json({
      success: true,
      data: pkg,
      message: 'Package created successfully',
    });
  })
);

/**
 * GET /api/v1/packages/search
 * Search packages by tracking number
 */
router.get(
  '/search',
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
      return;
    }
    const packages = await searchPackagesByTrackingNumber(q, req.user!.userId);
    res.json({
      success: true,
      data: packages,
    });
  })
);

/**
 * GET /api/v1/packages/stats
 * Get dashboard statistics
 */
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const stats = await getUserDashboardStats(req.user!.userId);
    res.json({
      success: true,
      data: stats,
    });
  })
);

/**
 * GET /api/v1/packages/:id
 * Get package details
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const pkg = await getPackageById(req.params.id, req.user!.userId);
    res.json({
      success: true,
      data: pkg,
    });
  })
);

/**
 * PATCH /api/v1/packages/:id
 * Update package (limited fields for users)
 */
router.patch(
  '/:id',
  validate(updatePackageSchema),
  asyncHandler(async (req, res) => {
    const pkg = await updatePackageByUser(req.params.id, req.user!.userId, req.body);
    res.json({
      success: true,
      data: pkg,
      message: 'Package updated successfully',
    });
  })
);

/**
 * DELETE /api/v1/packages/:id
 * Delete package (only if not shipped)
 */
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deletePackage(req.params.id, req.user!.userId);
    res.json({
      success: true,
      message: 'Package deleted successfully',
    });
  })
);

/**
 * GET /api/v1/packages/:id/timeline
 * Get package tracking timeline
 */
router.get(
  '/:id/timeline',
  asyncHandler(async (req, res) => {
    const pkg = await getPackageById(req.params.id, req.user!.userId);
    const timeline = await getPackageTimeline(pkg.id);
    
    // If pre-warehouse, also get external tracking
    let externalTracking = null;
    if (isPreWarehouseStatus(pkg.status)) {
      externalTracking = await getExternalTracking(
        pkg.externalTrackingNumber,
        pkg.courier as CourierProvider
      );
    }

    res.json({
      success: true,
      data: {
        timeline,
        externalTracking,
      },
    });
  })
);

export default router;
