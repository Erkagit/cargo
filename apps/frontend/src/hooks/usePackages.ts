import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { 
  Package, 
  PackageWithDetails, 
  PackageCreateInput,
  PaginatedResponse,
  DashboardStats 
} from '@cargo/shared';

// Query keys
export const packageKeys = {
  all: ['packages'] as const,
  lists: () => [...packageKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...packageKeys.lists(), filters] as const,
  details: () => [...packageKeys.all, 'detail'] as const,
  detail: (id: string) => [...packageKeys.details(), id] as const,
  stats: () => [...packageKeys.all, 'stats'] as const,
};

// Fetch user packages
export function usePackages(page = 1, limit = 20) {
  return useQuery({
    queryKey: packageKeys.list({ page, limit }),
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Package>>(
        `/packages?page=${page}&limit=${limit}`
      );
      return data;
    },
  });
}

// Fetch single package
export function usePackage(id: string) {
  return useQuery({
    queryKey: packageKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: PackageWithDetails }>(
        `/packages/${id}`
      );
      return data.data;
    },
    enabled: !!id,
  });
}

// Fetch package timeline
export function usePackageTimeline(id: string) {
  return useQuery({
    queryKey: [...packageKeys.detail(id), 'timeline'],
    queryFn: async () => {
      const { data } = await api.get(`/packages/${id}/timeline`);
      return data.data;
    },
    enabled: !!id,
  });
}

// Fetch dashboard stats
export function useDashboardStats() {
  return useQuery({
    queryKey: packageKeys.stats(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: DashboardStats }>(
        '/packages/stats'
      );
      return data.data;
    },
  });
}

// Create package
export function useCreatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: PackageCreateInput) => {
      const { data } = await api.post('/packages', input);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: packageKeys.all });
    },
  });
}

// Delete package
export function useDeletePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/packages/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: packageKeys.all });
    },
  });
}

// Search packages
export function useSearchPackages(query: string) {
  return useQuery({
    queryKey: [...packageKeys.all, 'search', query],
    queryFn: async () => {
      const { data } = await api.get(`/packages/search?q=${encodeURIComponent(query)}`);
      return data.data;
    },
    enabled: query.length >= 3,
  });
}
