import { apiRequest } from '@/shared/api/api-client';

export interface Profile {
  _id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  address?: string;
}

export type UpdateProfileInput = Partial<
  Pick<Profile, 'firstName' | 'lastName' | 'phone' | 'avatar' | 'address'>
>;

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
