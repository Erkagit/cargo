import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import type { PublicTrackingResult } from '@cargo/shared';

interface UsePublicTrackingReturn {
  tracking: PublicTrackingResult | null;
  isLoading: boolean;
  error: string | null;
  search: (trackingNumber: string) => Promise<void>;
  clear: () => void;
}

/**
 * Hook for public tracking lookup (no authentication required)
 */
export function usePublicTracking(): UsePublicTrackingReturn {
  const [tracking, setTracking] = useState<PublicTrackingResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (trackingNumber: string) => {
    if (!trackingNumber.trim()) {
      setError('Tracking дугаар оруулна уу');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTracking(null);

    try {
      const response = await api.get('/public/track', {
        params: { trackingNumber: trackingNumber.trim() },
      });

      if (response.data.success) {
        setTracking(response.data.data);
      } else {
        setError(response.data.error || 'Бараа олдсонгүй');
      }
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { error?: string; message?: string } } };
      const errorMessage = 
        errorResponse.response?.data?.error || 
        errorResponse.response?.data?.message ||
        'Алдаа гарлаа. Дахин оролдоно уу.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setTracking(null);
    setError(null);
  }, []);

  return {
    tracking,
    isLoading,
    error,
    search,
    clear,
  };
}
