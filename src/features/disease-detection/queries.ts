import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/query-keys';
import {
  createDiseaseReport,
  deleteMyDiseaseReport,
  getMyDiseaseReport,
  getMyDiseaseReports,
} from './api';

export function useMyDiseaseReports() {
  return useQuery({
    queryKey: queryKeys.diseaseReports.list(),
    queryFn: getMyDiseaseReports,
    refetchInterval: (query) =>
      query.state.data?.some(
        (report) =>
          report.processingStatus === 'pending' ||
          report.processingStatus === 'processing'
      )
        ? 2500
        : false,
  });
}

export function useMyDiseaseReport(id: string) {
  return useQuery({
    queryKey: queryKeys.diseaseReports.detail(id),
    queryFn: () => getMyDiseaseReport(id),
    enabled: Boolean(id),
  });
}

export function useCreateDiseaseReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ profileId, image }: { profileId: string; image: File }) =>
      createDiseaseReport(profileId, image),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.diseaseReports.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}

export function useDeleteDiseaseReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMyDiseaseReport(id),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.diseaseReports.detail(id),
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.diseaseReports.all,
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });
}
