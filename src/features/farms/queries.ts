import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import { createFarm, deleteFarm, getMyFarms, updateFarm } from './api';
import type { CreateFarmInput, UpdateFarmInput } from './types';

export function useMyFarms() {
  return useQuery({
    queryKey: queryKeys.farms.list(),
    queryFn: getMyFarms,
  });
}

export function useCreateFarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateFarmInput) => createFarm(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.farms.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useUpdateFarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFarmInput }) =>
      updateFarm(id, input),
    onSuccess: async (farm) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.farms.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.farms.detail(farm._id),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useDeleteFarm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFarm(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.farms.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}
