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
    role?: string;
    isEmailVerified: boolean;
  };
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const result = await apiRequest<LoginResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  useAuthStore.getState().setAccessToken(result.accessToken);
  useAuthStore.getState().setName(result.user.name);
  return result;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export function register(input: RegisterInput): Promise<unknown> {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function verifyEmail(token: string): Promise<null> {
  return apiRequest<null>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export function resendVerificationEmail(email: string): Promise<null> {
  return apiRequest<null>('/auth/resend-verification-email', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function requestPasswordReset(email: string): Promise<null> {
  return apiRequest<null>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<null> {
  const result = await apiRequest<null>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
  useAuthStore.getState().clearAccessToken();
  return result;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest<null>('/auth/logout', { method: 'POST' });
  } finally {
    useAuthStore.getState().clearAccessToken();
  }
}
