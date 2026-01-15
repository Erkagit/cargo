import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { 
  Announcement, 
  CreateAnnouncementInput, 
  UpdateAnnouncementInput 
} from '@cargo/shared';

export const announcementKeys = {
  all: ['announcements'] as const,
  lists: () => [...announcementKeys.all, 'list'] as const,
  latest: () => [...announcementKeys.all, 'latest'] as const,
};

export function useLatestAnnouncement() {
  return useQuery({
    queryKey: announcementKeys.latest(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: Announcement | null }>(
        '/announcements/latest'
      );
      return data.data;
    },
    retry: 1,
  });
}

export function useAnnouncements() {
  return useQuery({
    queryKey: announcementKeys.lists(),
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: Announcement[] }>(
        '/announcements'
      );
      return data.data;
    },
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newAnnouncement: CreateAnnouncementInput) => {
      const { data } = await api.post<{ success: boolean; data: Announcement }>(
        '/announcements',
        newAnnouncement
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
    },
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: UpdateAnnouncementInput & { id: string }) => {
      const { data } = await api.patch<{ success: boolean; data: Announcement }>(
        `/announcements/${id}`,
        updates
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
    },
  });
}
