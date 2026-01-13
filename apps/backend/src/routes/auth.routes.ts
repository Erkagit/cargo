import { Router } from 'express';
import { validate, asyncHandler } from '../middleware/index.js';
import { authenticate } from '../middleware/auth.js';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} from './schemas.js';
import {
  registerUser,
  loginUser,
  getUserById,
  updateUserProfile,
  changePassword,
} from '../services/auth.service.js';

const router: Router = Router();

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Registration successful',
    });
  })
);

/**
 * POST /api/v1/auth/login
 * Login user
 */
router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body);
    res.json({
      success: true,
      data: result,
      message: 'Login successful',
    });
  })
);

/**
 * GET /api/v1/auth/me
 * Get current user profile
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await getUserById(req.user!.userId);
    res.json({
      success: true,
      data: user,
    });
  })
);

/**
 * PATCH /api/v1/auth/profile
 * Update user profile
 */
router.patch(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const user = await updateUserProfile(req.user!.userId, req.body);
    res.json({
      success: true,
      data: user,
      message: 'Profile updated successfully',
    });
  })
);

/**
 * POST /api/v1/auth/change-password
 * Change password
 */
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    await changePassword(
      req.user!.userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  })
);

export default router;
