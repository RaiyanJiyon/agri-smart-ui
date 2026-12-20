import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import {
  createCropRecommendation,
  deleteMyRecommendation,
  getMyRecommendation,
  getMyRecommendations,
} from './api';
import type { CreateCropRecommendationInput } from './types';

export function useMyRecommendations() {
  return useQuery({
    queryKey: queryKeys.cropRecommendations.list(),
    queryFn: getMyRecommendations,
    refetchInterval: (query) =>
      query.state.data?.some(
        (item) =>
          item.processingStatus === 'pending' ||
          item.processingStatus === 'processing'
      )
        ? 2500
        : false,
  });
}

export function useMyRecommendation(id: string) {
  return useQuery({
    queryKey: queryKeys.cropRecommendations.detail(id),
    queryFn: () => getMyRecommendation(id),
    enabled: Boolean(id),
  });
}

export function useCreateCropRecommendation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCropRecommendationInput) =>
      createCropRecommendation(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.cropRecommendations.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useDeleteCropRecommendation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMyRecommendation(id),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.cropRecommendations.detail(id),
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.cropRecommendations.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}
