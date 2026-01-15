import { Router } from 'express';
import { validate, asyncHandler } from '../middleware/index.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from './schemas.js';
import { announcementService } from '../services/announcement.service.js';

const router: Router = Router();

// Public route to get latest announcement
router.get(
  '/latest',
  asyncHandler(async (req, res) => {
    const announcement = await announcementService.getLatestAnnouncement();
    res.json({
      success: true,
      data: announcement,
    });
  })
);

// Admin routes - Require authentication and admin role
router.use(authenticate, requireAdmin);

router.post(
  '/',
  validate(createAnnouncementSchema),
  asyncHandler(async (req, res) => {
    const announcement = await announcementService.createAnnouncement(req.body);
    res.status(201).json({
      success: true,
      data: announcement,
    });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const announcements = await announcementService.getAllAnnouncements();
    res.json({
      success: true,
      data: announcements,
    });
  })
);

router.patch(
  '/:id',
  validate(updateAnnouncementSchema),
  asyncHandler(async (req, res) => {
    const announcement = await announcementService.updateAnnouncement(
      req.params.id,
      req.body
    );
    res.json({
      success: true,
      data: announcement,
    });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await announcementService.deleteAnnouncement(req.params.id);
    res.json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  })
);

export default router;
