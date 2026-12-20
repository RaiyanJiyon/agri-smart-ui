import { apiRequest } from '@/shared/api/api-client';
import type { CreateFarmInput, Farm, UpdateFarmInput } from './types';

export function getMyFarms(): Promise<Farm[]> {
  return apiRequest<Farm[]>('/farms', { authenticated: true });
}

export function createFarm(input: CreateFarmInput): Promise<Farm> {
  return apiRequest<Farm>('/farms', {
    method: 'POST',
    authenticated: true,
    body: JSON.stringify(input),
  });
}

export function updateFarm(id: string, input: UpdateFarmInput): Promise<Farm> {
  return apiRequest<Farm>(`/farms/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    authenticated: true,
    body: JSON.stringify(input),
  });
}

export function deleteFarm(id: string): Promise<null> {
  return apiRequest<null>(`/farms/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
