import { apiRequest } from '@/shared/api/api-client';
import type {
  CreateCropRecommendationInput,
  CropRecommendation,
} from './types';

export function createCropRecommendation(
  input: CreateCropRecommendationInput
): Promise<CropRecommendation> {
  return apiRequest<CropRecommendation>('/crop-recommendations', {
    method: 'POST',
    authenticated: true,
    body: JSON.stringify(input),
  });
}

export function getMyRecommendations(): Promise<CropRecommendation[]> {
  return apiRequest<CropRecommendation[]>('/crop-recommendations', {
    authenticated: true,
  });
}

export function getMyRecommendation(id: string): Promise<CropRecommendation> {
  return apiRequest<CropRecommendation>(
    `/crop-recommendations/${encodeURIComponent(id)}`,
    { authenticated: true }
  );
}

export function deleteMyRecommendation(id: string): Promise<null> {
  return apiRequest<null>(`/crop-recommendations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
