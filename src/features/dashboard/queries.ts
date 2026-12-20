import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import { getDashboardSummary } from './api';

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboard.all,
    queryFn: getDashboardSummary,
  });
}
