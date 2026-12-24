import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import {
  getCurrentProfile,
  removeCurrentAvatar,
  updateCurrentProfile,
  uploadCurrentAvatar,
} from './api';
import type { UpdateProfileInput } from './types';

export function useCurrentProfile() {
  return useQuery({
    queryKey: queryKeys.profile.current,
    queryFn: getCurrentProfile,
  });
}

export function useUpdateCurrentProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateCurrentProfile(input),
    onSuccess: async (profile) => {
      queryClient.setQueryData(queryKeys.profile.current, profile);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      });
    },
  });
}

export function useUploadCurrentAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadCurrentAvatar(file),
    onSuccess: async (profile) => {
      queryClient.setQueryData(queryKeys.profile.current, profile);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      });
    },
  });
}

export function useRemoveCurrentAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeCurrentAvatar,
    onSuccess: async (profile) => {
      queryClient.setQueryData(queryKeys.profile.current, profile);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      });
    },
  });
}
