import { apiRequest } from '@/shared/api/api-client';
import { useAuthStore } from './store';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  user: {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
  };
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const result = await apiRequest<LoginResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  useAuthStore.getState().setAccessToken(result.accessToken);
  return result;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest<null>('/auth/logout', { method: 'POST' });
  } finally {
    useAuthStore.getState().clearAccessToken();
  }
}
