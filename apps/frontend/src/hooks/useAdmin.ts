import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type {
  Package,
  MasterShipmentWithPackages,
  MasterShipmentCreateInput,
  MasterShipmentStatus,
  PackageStatus,
  AdminDashboardStats,
} from '@cargo/shared';

// Query keys
export const adminKeys = {
  all: ['admin'] as const,
  stats: () => [...adminKeys.all, 'stats'] as const,
  packages: () => [...adminKeys.all, 'packages'] as const,
  packageList: (filters: Record<string, unknown>) => [...adminKeys.packages(), filters] as const,
  warehousePackages: () => [...adminKeys.packages(), 'warehouse'] as const,
  shipments: () => [...adminKeys.all, 'shipments'] as const,
  shipmentList: (filters: Record<string, unknown>) => [...adminKeys.shipments(), filters] as const,
  shipmentDetail: (id: string) => [...adminKeys.shipments(), id] as const,
  activeShipments: () => [...adminKeys.shipments(), 'active'] as const,
};

// Dashboard stats
export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: AdminDashboardStats }>(
        '/admin/stats'
      );
      return data.data;
    },
  });
}

// All packages
export function useAdminPackages(page = 1, limit = 20, filters?: { status?: PackageStatus }) {
  return useQuery({
    queryKey: adminKeys.packageList({ page, limit, ...filters }),
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (filters?.status) params.append('status', filters.status);
      const { data } = await api.get(`/admin/packages?${params}`);
      return data;
    },
  });
}

// Warehouse packages
export function useWarehousePackages() {
  return useQuery({
    queryKey: adminKeys.warehousePackages(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: Package[] }>(
        '/admin/packages/warehouse'
      );
      return data;
    },
  });
}

// Mark package as received
export function useMarkPackageReceived() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (packageId: string) => {
      const { data } = await api.post(`/admin/packages/${packageId}/receive`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
    },
  });
}

// Update package status
export function useUpdatePackageStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, description }: { id: string; status: PackageStatus; description?: string }) => {
      const { data } = await api.patch(`/admin/packages/${id}/status`, { status, description });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
    },
  });
}

// All shipments
export function useAdminShipments(page = 1, limit = 20, filters?: { status?: MasterShipmentStatus }) {
  return useQuery({
    queryKey: adminKeys.shipmentList({ page, limit, ...filters }),
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (filters?.status) params.append('status', filters.status);
      const { data } = await api.get(`/admin/shipments?${params}`);
      return data;
    },
  });
}

// Active shipments
export function useActiveShipments() {
  return useQuery({
    queryKey: adminKeys.activeShipments(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: MasterShipmentWithPackages[] }>(
        '/admin/shipments/active'
      );
      return data.data;
    },
  });
}

// Single shipment
export function useShipment(id: string) {
  return useQuery({
    queryKey: adminKeys.shipmentDetail(id),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: MasterShipmentWithPackages }>(
        `/admin/shipments/${id}`
      );
      return data.data;
    },
    enabled: !!id,
  });
}

// Alias for ShipmentDetailPage
export const useShipmentDetail = useShipment;

// Assign packages to existing shipment
export function useAssignPackages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, packageIds }: { id: string; packageIds: string[] }) => {
      const { data } = await api.post(`/admin/shipments/${id}/packages`, { packageIds });
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.shipmentDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
    },
  });
}

// Create shipment
export function useCreateShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: MasterShipmentCreateInput) => {
      const { data } = await api.post('/admin/shipments', input);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.shipments() });
    },
  });
}

// Update shipment status
export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
      description,
      location,
    }: {
      id: string;
      status: MasterShipmentStatus;
      description?: string;
      location?: string;
    }) => {
      const { data } = await api.patch(`/admin/shipments/${id}/status`, {
        status,
        description,
        location,
      });
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.shipmentDetail(variables.id) });
      queryClient.invalidateQueries({ queryKey: adminKeys.shipments() });
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
    },
  });
}

// Bulk assign packages
export function useBulkAssignPackages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ packageIds, masterShipmentId }: { packageIds: string[]; masterShipmentId: string }) => {
      const { data } = await api.post('/admin/packages/bulk-assign', {
        packageIds,
        masterShipmentId,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
      queryClient.invalidateQueries({ queryKey: adminKeys.shipments() });
    },
  });
}

// Remove package from shipment
export function useRemovePackageFromShipment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ shipmentId, packageId }: { shipmentId: string; packageId: string }) => {
      await api.delete(`/admin/shipments/${shipmentId}/packages/${packageId}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.shipmentDetail(variables.shipmentId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.packages() });
    },
  });
}
