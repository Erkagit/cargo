import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getPublicTracking } from '../services/public-tracking.service.js';
import { BadRequestError } from '../middleware/error.js';

const router: Router = Router();

/**
 * Stricter rate limiting for public endpoints
 * Prevents abuse and enumeration attacks
 */
const publicTrackingLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 10, // 10 requests per minute per IP
  message: {
    success: false,
    error: 'Хэт олон хүсэлт илгээлээ. 1 минутын дараа дахин оролдоно уу.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip successful requests from counting (optional)
  // skipSuccessfulRequests: true,
});

/**
 * Validation schema for tracking number
 */
const trackingQuerySchema = z.object({
  trackingNumber: z
    .string()
    .min(5, 'Tracking дугаар хамгийн багадаа 5 тэмдэгт байна')
    .max(50, 'Tracking дугаар хэт урт байна')
    .regex(/^[A-Za-z0-9-_]+$/, 'Tracking дугаар зөвхөн үсэг, тоо агуулна'),
});

/**
 * @route   GET /api/v1/public/track
 * @desc    Public tracking lookup (no auth required)
 * @access  Public
 * @param   trackingNumber - External courier tracking number
 * 
 * Security measures:
 * - Rate limited (10 req/min per IP)
 * - Input validation
 * - No sensitive data in response
 * - Sanitized error messages
 */
router.get('/track', publicTrackingLimiter, async (req: Request, res: Response) => {
  try {
    // Validate query parameter
    const validation = trackingQuerySchema.safeParse({
      trackingNumber: req.query.trackingNumber,
    });

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: validation.error.errors[0]?.message || 'Tracking дугаар буруу байна',
      });
    }

    const { trackingNumber } = validation.data;

    // Get public tracking info
    const result = await getPublicTracking(trackingNumber);

    if (!result) {
      // Generic message - don't reveal if tracking number exists
      return res.status(404).json({
        success: false,
        error: 'Бараа олдсонгүй',
        message: 'Энэ tracking дугаартай бараа бүртгэгдээгүй байна. Tracking дугаараа шалгана уу.',
      });
    }

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Public tracking error:', error);
    // Don't expose internal errors
    return res.status(500).json({
      success: false,
      error: 'Системийн алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу.',
    });
  }
});

/**
 * @route   GET /api/v1/public/health
 * @desc    Public health check
 * @access  Public
 */
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Public API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
