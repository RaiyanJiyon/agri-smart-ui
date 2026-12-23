import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from './store';

const storedValues = new Map<string, string>();
const sessionStorage = {
  getItem: vi.fn((key: string) => storedValues.get(key) ?? null),
  setItem: vi.fn((key: string, value: string) => {
    storedValues.set(key, value);
  }),
  removeItem: vi.fn((key: string) => {
    storedValues.delete(key);
  }),
};

function accessToken(userId: string) {
  const payload = btoa(
    JSON.stringify({
      userId,
      email: `${userId}@example.com`,
      role: 'farmer',
    })
  );
  return `header.${payload}.signature`;
}

beforeEach(() => {
  storedValues.clear();
  vi.stubGlobal('window', { sessionStorage });
  useAuthStore.setState({ accessToken: null, identity: null });
});

afterEach(() => {
  useAuthStore.getState().clearAccessToken();
  vi.unstubAllGlobals();
});

describe('auth store account name persistence', () => {
  it('restores the account name with the access token after a reload', () => {
    const token = accessToken('farmer-1');
    useAuthStore.getState().setAccessToken(token);
    useAuthStore.getState().setName('Raiyan Jiyon');

    useAuthStore.setState({ accessToken: null, identity: null });
    useAuthStore.getState().setAccessToken(token);

    expect(useAuthStore.getState().identity?.name).toBe('Raiyan Jiyon');
  });

  it('does not use a stored name for a different account', () => {
    useAuthStore.getState().setAccessToken(accessToken('farmer-1'));
    useAuthStore.getState().setName('Raiyan Jiyon');

    useAuthStore.setState({ accessToken: null, identity: null });
    useAuthStore.getState().setAccessToken(accessToken('farmer-2'));

    expect(useAuthStore.getState().identity?.name).toBeUndefined();
  });

  it('clears the stored account name when logging out', () => {
    const token = accessToken('farmer-1');
    useAuthStore.getState().setAccessToken(token);
    useAuthStore.getState().setName('Raiyan Jiyon');
    useAuthStore.getState().clearAccessToken();
    useAuthStore.getState().setAccessToken(token);

    expect(useAuthStore.getState().identity?.name).toBeUndefined();
  });
});
