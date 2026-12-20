import { apiRequest } from '@/shared/api/api-client';
import type { DiseaseReport } from './types';

export function createDiseaseReport(
  profileId: string,
  image: File
): Promise<DiseaseReport> {
  const body = new FormData();
  body.append('profileId', profileId);
  body.append('image', image);

  return apiRequest<DiseaseReport>('/disease-detection', {
    method: 'POST',
    authenticated: true,
    body,
  });
}

export function getMyDiseaseReports(): Promise<DiseaseReport[]> {
  return apiRequest<DiseaseReport[]>('/disease-detection', {
    authenticated: true,
  });
}

export function getMyDiseaseReport(id: string): Promise<DiseaseReport> {
  return apiRequest<DiseaseReport>(
    `/disease-detection/${encodeURIComponent(id)}`,
    { authenticated: true }
  );
}

export function deleteMyDiseaseReport(id: string): Promise<null> {
  return apiRequest<null>(`/disease-detection/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
