import { apiRequest } from '@/shared/api/api-client';
import type { Profile, UpdateProfileInput } from './types';

export function getCurrentProfile(): Promise<Profile | null> {
  return apiRequest<Profile | null>('/profile/me', { authenticated: true });
}

export function updateCurrentProfile(
  input: UpdateProfileInput
): Promise<Profile> {
  return apiRequest<Profile>('/profile/me', {
    method: 'PATCH',
    authenticated: true,
    body: JSON.stringify(input),
  });
}
