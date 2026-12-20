import { apiRequest } from '@/shared/api/api-client';
import type { DashboardSummary } from './types';

export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>('/dashboard', { authenticated: true });
}
