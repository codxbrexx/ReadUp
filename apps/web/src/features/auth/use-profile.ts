'use client';

import type { UpdateProfileRequest, UserProfile } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/api';
import { useIdentity } from './auth-store';

export function useProfile() {
  const ready = useIdentity((s) => s.status === 'ready');
  return useQuery({ queryKey: queryKeys.me, queryFn: api.me, enabled: ready, staleTime: 5 * 60_000 });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: UpdateProfileRequest) => api.updateMe(changes),
    onSuccess: (profile: UserProfile) => {
      if (useIdentity.getState().uid !== profile.id) return;
      queryClient.setQueryData(queryKeys.me, profile);
      void queryClient.invalidateQueries({ queryKey: queryKeys.progress });
      void queryClient.invalidateQueries({ queryKey: queryKeys.recommended });
    },
  });
}
