import { apiRequest } from '@/shared/api/api-client';
import type { Farm } from '@/features/farms/api';
import type { Profile } from '@/features/profile/api';

export interface DashboardSummary {
  profile: Profile | null;
  farms: Farm[];
  recentRecommendations: unknown[];
  recentDiseaseReports: unknown[];
  recentConversations: unknown[];
}

export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>('/dashboard', { authenticated: true });
}
