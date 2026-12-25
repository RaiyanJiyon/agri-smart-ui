import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import {
  getAdminActivities,
  getAdminAIUsageStatistics,
  getAdminDashboardStatistics,
  getAdminActivity,
  getAdminUsers,
  getAdminUser,
  updateAdminUserStatus,
} from './api';
import type { AdminListParams, AdminUserStatus } from './types';

export function useAdminDashboardStatistics() {
  return useQuery({
    queryKey: queryKeys.adminDashboard.statistics,
    queryFn: getAdminDashboardStatistics,
  });
}

export function useAdminAIUsageStatistics() {
  return useQuery({
    queryKey: queryKeys.adminDashboard.aiUsage,
    queryFn: getAdminAIUsageStatistics,
  });
}

export function useAdminUsers(params: AdminListParams) {
  return useQuery({
    queryKey: queryKeys.adminUsers.list({ ...params }),
    queryFn: () => getAdminUsers(params),
  });
}

export function useAdminUser(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.adminUsers.detail(userId),
    queryFn: () => getAdminUser(userId),
    enabled,
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
    }: {
      userId: string;
      status: AdminUserStatus;
    }) => updateAdminUserStatus(userId, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.adminActivities.all,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.adminDashboard.all,
        }),
      ]);
    },
  });
}

export function useAdminActivities(params: AdminListParams) {
  return useQuery({
    queryKey: queryKeys.adminActivities.list({ ...params }),
    queryFn: () => getAdminActivities(params),
  });
}

export function useAdminActivity(activityId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.adminActivities.detail(activityId),
    queryFn: () => getAdminActivity(activityId),
    enabled,
  });
}
