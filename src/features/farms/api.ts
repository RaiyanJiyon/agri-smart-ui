import { apiRequest } from '@/shared/api/api-client';

export type FarmAreaUnit = 'acre' | 'hectare' | 'bigha' | 'katha';

export interface Farm {
  _id: string;
  name: string;
  location: string;
  area: number;
  areaUnit: FarmAreaUnit;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFarmInput {
  name: string;
  location: string;
  area: number;
  areaUnit: FarmAreaUnit;
}

export type UpdateFarmInput = Partial<CreateFarmInput>;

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
