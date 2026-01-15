import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { config } from '../config/index.js';
import { 
  ConflictError, 
  UnauthorizedError, 
  NotFoundError 
} from '../middleware/error.js';
import { UserRole } from '@cargo/shared';
import type { User, AuthResponse, UserCreateInput, UserLoginInput } from '@cargo/shared';

const SALT_ROUNDS = 12;

/**
 * Register a new user
 */
export async function registerUser(input: UserCreateInput): Promise<AuthResponse> {
  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { phone: input.phone },
  });

  if (existingUser) {
    throw new ConflictError('Энэ утасны дугаар бүртгэлтэй байна');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  // Create user
  const user = await prisma.user.create({
    data: {
      phone: input.phone,
      password: hashedPassword,
      role: UserRole.USER,
    },
  });

  // Generate token
  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    accessToken: token,
  };
}

/**
 * Login user
 */
export async function loginUser(input: UserLoginInput): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({
    where: { phone: input.phone },
  });

  if (!user) {
    throw new UnauthorizedError('Утасны дугаар эсвэл нууц үг буруу байна');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Бүртгэл идэвхгүй байна');
  }

  const isValidPassword = await bcrypt.compare(input.password, user.password);

  if (!isValidPassword) {
    throw new UnauthorizedError('Утасны дугаар эсвэл нууц үг буруу байна');
  }

  const token = generateToken(user);

  return {
    user: sanitizeUser(user),
    accessToken: token,
  };
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<Omit<User, 'password'>> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return sanitizeUser(user);
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  data: { name?: string; firstName?: string; lastName?: string; phone?: string }
): Promise<Omit<User, 'password'>> {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });

  return sanitizeUser(user);
}

/**
 * Change password
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const isValid = await bcrypt.compare(currentPassword, user.password);

  if (!isValid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });
}

/**
 * Generate JWT token
 */
function generateToken(user: { id: string; email: string; role: string }): string {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Remove sensitive fields from user object
 */
function sanitizeUser(user: {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): Omit<User, 'password'> {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone ?? undefined,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role as UserRole,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
