import { apiRequest } from '@/shared/api/api-client';
import type { Notification, NotificationListResult } from './types';

export function getNotifications(
  page = 1,
  limit = 20
): Promise<NotificationListResult> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<NotificationListResult>(`/notification?${params}`, {
    authenticated: true,
  });
}

export function getNotification(id: string): Promise<Notification> {
  return apiRequest<Notification>(`/notification/${encodeURIComponent(id)}`, {
    authenticated: true,
  });
}

export function markNotificationRead(id: string): Promise<Notification> {
  return apiRequest<Notification>(
    `/notification/${encodeURIComponent(id)}/read`,
    { method: 'PATCH', authenticated: true }
  );
}

export function markAllNotificationsRead(): Promise<null> {
  return apiRequest<null>('/notification/read-all', {
    method: 'PATCH',
    authenticated: true,
  });
}

export function deleteNotification(id: string): Promise<null> {
  return apiRequest<null>(`/notification/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
