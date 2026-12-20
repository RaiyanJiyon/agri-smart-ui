'use client';

import { create } from 'zustand';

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
  clearAccessToken: () => set({ accessToken: null, identity: null }),
}));
