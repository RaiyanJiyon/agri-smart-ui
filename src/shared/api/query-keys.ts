type QueryFilters = Readonly<
  Record<string, string | number | boolean | undefined>
>;

function createResourceQueryKeys(resource: string) {
  const all = [resource] as const;

  return {
    all,
    lists: () => [...all, 'list'] as const,
    list: (filters?: QueryFilters) =>
      filters
        ? ([...all, 'list', filters] as const)
        : ([...all, 'list'] as const),
    detail: (id: string) => [...all, 'detail', id] as const,
  };
}

export const queryKeys = {
  auth: {
    all: ['auth'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
  },
  profile: {
    all: ['profile'] as const,
    current: ['profile', 'current'] as const,
  },
  farms: createResourceQueryKeys('farms'),
  cropRecommendations: createResourceQueryKeys('crop-recommendations'),
  diseaseReports: createResourceQueryKeys('disease-detection'),
  conversations: createResourceQueryKeys('ai-assistant'),
  notifications: createResourceQueryKeys('notification'),
  adminUsers: createResourceQueryKeys('admin-users'),
  adminActivities: createResourceQueryKeys('admin-activities'),
  adminDashboard: {
    all: ['admin-dashboard'] as const,
    statistics: ['admin-dashboard', 'statistics'] as const,
    aiUsage: ['admin-dashboard', 'ai-usage'] as const,
  },
};
