export interface AdminDashboardStatistics {
  totalUsers: number;
  activeUsers: number;
  totalAiRequests: number;
  totalDiseaseAnalyses: number;
  totalCropRecommendations: number;
}

export interface AdminAIUsageStatistics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  totalTokens: number;
  averageLatencyMs: number;
  byOperation: {
    chat: number;
    cropRecommendation: number;
    diseaseDetection: number;
  };
}

export type AdminUserRole = 'farmer' | 'admin' | 'super_admin';
export type AdminUserStatus = 'active' | 'inactive' | 'blocked' | 'suspended';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  isEmailVerified: boolean;
  status: AdminUserStatus;
  profileImage?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserListResult {
  users: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type AdminActivityAction =
  | 'view_user'
  | 'view_users'
  | 'block_user'
  | 'unblock_user'
  | 'deactivate_user'
  | 'activate_user'
  | 'update_user_status'
  | 'view_dashboard_statistics'
  | 'view_ai_usage_statistics';

export interface AdminActivityUser {
  _id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  status?: AdminUserStatus;
}

export interface AdminActivity {
  _id: string;
  adminId: AdminActivityUser;
  action: AdminActivityAction;
  targetUserId?: AdminActivityUser;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt?: string;
}

export interface AdminActivityListResult {
  activities: AdminActivity[];
  pagination: AdminUserListResult['pagination'];
}

export interface AdminListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: AdminUserRole | '';
  status?: AdminUserStatus | '';
  action?: AdminActivityAction | '';
}
