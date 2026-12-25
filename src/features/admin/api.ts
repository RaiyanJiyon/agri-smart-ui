import { apiRequest } from '@/shared/api/api-client';
import type {
  AdminActivity,
  AdminActivityListResult,
  AdminAIUsageStatistics,
  AdminDashboardStatistics,
  AdminListParams,
  AdminUser,
  AdminUserListResult,
  AdminUserStatus,
} from './types';

function queryString(params: AdminListParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const value = search.toString();
  return value ? `?${value}` : '';
}

export function getAdminDashboardStatistics() {
  return apiRequest<AdminDashboardStatistics>('/admin/dashboard/statistics', {
    authenticated: true,
  });
}

export function getAdminAIUsageStatistics() {
  return apiRequest<AdminAIUsageStatistics>('/admin/ai-usage/statistics', {
    authenticated: true,
  });
}

export function getAdminUsers(params: AdminListParams) {
  return apiRequest<AdminUserListResult>(`/admin/users${queryString(params)}`, {
    authenticated: true,
  });
}

export function getAdminUser(userId: string) {
  return apiRequest<AdminUser>(`/admin/users/${userId}`, {
    authenticated: true,
  });
}

export function updateAdminUserStatus(userId: string, status: AdminUserStatus) {
  return apiRequest<AdminUser>(`/admin/users/${userId}/status`, {
    method: 'PATCH',
    authenticated: true,
    body: JSON.stringify({ status }),
  });
}

export function getAdminActivities(params: AdminListParams) {
  return apiRequest<AdminActivityListResult>(
    `/admin/activity${queryString(params)}`,
    { authenticated: true }
  );
}

export function getAdminActivity(activityId: string) {
  return apiRequest<AdminActivity>(`/admin/activity/${activityId}`, {
    authenticated: true,
  });
}
