import { CourierProvider, ShippingRoute } from '../enums';

/**
 * Courier provider display names
 */
export const COURIER_LABELS: Record<CourierProvider, string> = {
  [CourierProvider.SF_EXPRESS]: '顺丰速运 (SF Express)',
  [CourierProvider.ZTO]: '中通快递 (ZTO)',
  [CourierProvider.YTO]: '圆通速递 (YTO)',
  [CourierProvider.YUNDA]: '韵达快递 (Yunda)',
  [CourierProvider.STO]: '申通快递 (STO)',
  [CourierProvider.EMS]: '中国邮政 (EMS)',
  [CourierProvider.JD_LOGISTICS]: '京东物流 (JD)',
  [CourierProvider.CAINIAO]: '菜鸟裹裹 (Cainiao)',
  [CourierProvider.OTHER]: 'Other',
};

/**
 * Shipping route display names
 */
export const ROUTE_LABELS: Record<ShippingRoute, string> = {
  [ShippingRoute.GUANGZHOU_ULAANBAATAR]: 'Guangzhou → Ulaanbaatar',
  [ShippingRoute.SHENZHEN_ULAANBAATAR]: 'Shenzhen → Ulaanbaatar',
  [ShippingRoute.SHANGHAI_ULAANBAATAR]: 'Shanghai → Ulaanbaatar',
  [ShippingRoute.BEIJING_ULAANBAATAR]: 'Beijing → Ulaanbaatar',
  [ShippingRoute.ERENHOT_ZAMYN_UUD]: 'Erenhot → Zamyn-Üüd',
};

/**
 * Estimated transit days per route
 */
export const ROUTE_ESTIMATED_DAYS: Record<ShippingRoute, number> = {
  [ShippingRoute.GUANGZHOU_ULAANBAATAR]: 12,
  [ShippingRoute.SHENZHEN_ULAANBAATAR]: 12,
  [ShippingRoute.SHANGHAI_ULAANBAATAR]: 10,
  [ShippingRoute.BEIJING_ULAANBAATAR]: 7,
  [ShippingRoute.ERENHOT_ZAMYN_UUD]: 3,
};

/**
 * API Configuration
 */
export const API_CONFIG = {
  VERSION: 'v1',
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: 100,
};

/**
 * Validation constants
 */
export const VALIDATION = {
  TRACKING_NUMBER_MIN_LENGTH: 8,
  TRACKING_NUMBER_MAX_LENGTH: 30,
  TRUCK_CODE_PATTERN: /^[A-Z]{2,3}-\d{4,6}$/,
  PHONE_PATTERN: /^\+?[1-9]\d{7,14}$/,
};
