import { useMutation } from '@tanstack/react-query';
import api from '../lib/api';
import { useAuthStore } from '../stores/auth.store';
import type { AuthResponse, UserCreateInput, UserLoginInput } from '@cargo/shared';

export function useLogin() {
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (input: UserLoginInput) => {
      const { data } = await api.post<{ success: boolean; data: AuthResponse }>(
        '/auth/login',
        input
      );
      return data.data;
    },
    onSuccess: (data) => {
      login(data.user, data.accessToken);
    },
  });
}

export function useRegister() {
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (input: UserCreateInput) => {
      const { data } = await api.post<{ success: boolean; data: AuthResponse }>(
        '/auth/register',
        input
      );
      return data.data;
    },
    onSuccess: (data) => {
      login(data.user, data.accessToken);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) => {
      await api.post('/auth/change-password', { currentPassword, newPassword });
    },
  });
}

export function useUpdateProfile() {
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation({
    mutationFn: async (input: { name?: string; firstName?: string; lastName?: string; phone?: string }) => {
      const { data } = await api.patch('/auth/profile', input);
      return data.data;
    },
    onSuccess: (data) => {
      updateUser(data);
    },
  });
}
