import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes.js';
import packageRoutes from './package.routes.js';
import adminRoutes from './admin.routes.js';
import announcementRoutes from './announcement.routes.js';
import publicRoutes from './public.routes.js';

const router: Router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'CargoZ API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/packages', packageRoutes);
router.use('/admin', adminRoutes);
router.use('/announcements', announcementRoutes);
router.use('/public', publicRoutes); // Public endpoints (no auth)

export default router;
