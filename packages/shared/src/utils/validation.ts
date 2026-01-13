import { VALIDATION } from '../constants';

/**
 * Validate tracking number format
 */
export function isValidTrackingNumber(trackingNumber: string): boolean {
  const trimmed = trackingNumber.trim();
  return (
    trimmed.length >= VALIDATION.TRACKING_NUMBER_MIN_LENGTH &&
    trimmed.length <= VALIDATION.TRACKING_NUMBER_MAX_LENGTH &&
    /^[A-Za-z0-9]+$/.test(trimmed)
  );
}

/**
 * Validate truck code format (e.g., MN-12345)
 */
export function isValidTruckCode(truckCode: string): boolean {
  return VALIDATION.TRUCK_CODE_PATTERN.test(truckCode.trim());
}

/**
 * Validate phone number
 */
export function isValidPhone(phone: string): boolean {
  return VALIDATION.PHONE_PATTERN.test(phone.trim());
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Generate a tracking ID
 */
export function generateTrackingId(prefix = 'PKG'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Generate truck code
 */
export function generateTruckCode(prefix = 'MN'): string {
  const number = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${number}`;
}
