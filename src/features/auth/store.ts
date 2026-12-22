'use client';

import { create } from 'zustand';

const ACCESS_TOKEN_STORAGE_KEY = 'agri-smart-access-token';

export function readStoredAccessToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredAccessToken(accessToken: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (accessToken) {
      window.sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
    } else {
      window.sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // The in-memory session remains usable if browser storage is unavailable.
  }
}

interface AuthState {
  accessToken: string | null;
  identity: {
    userId: string;
    email: string;
    role: string;
    name?: string;
  } | null;
  setAccessToken: (accessToken: string) => void;
  setName: (name: string) => void;
  clearAccessToken: () => void;
}

function readIdentity(token: string) {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64)) as Record<string, unknown>;
    if (
      typeof decoded.userId !== 'string' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.role !== 'string'
    ) {
      return null;
    }
    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  identity: null,
  setAccessToken: (accessToken) =>
    set((state) => {
      writeStoredAccessToken(accessToken);
      const identity = readIdentity(accessToken);
      return {
        accessToken,
        identity:
          identity && state.identity?.userId === identity.userId
            ? { ...identity, name: state.identity.name }
            : identity,
      };
    }),
  setName: (name) =>
    set((state) =>
      state.identity ? { identity: { ...state.identity, name } } : state
    ),
  clearAccessToken: () => {
    writeStoredAccessToken(null);
    set({ accessToken: null, identity: null });
  },
}));
