export type NotificationStatus = 'unread' | 'read';
export type NotificationType =
  'system' | 'account' | 'ai' | 'disease_detection' | 'crop_recommendation';

export interface Notification {
  _id: string;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  message: string;
  metadata: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationListResult {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  unreadCount: number;
}
