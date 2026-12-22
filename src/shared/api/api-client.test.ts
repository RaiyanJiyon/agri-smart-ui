import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { useAuthStore } from '../../features/auth/store';

type ApiRequest = typeof import('./api-client').apiRequest;

let apiRequest: ApiRequest;
const mockFetch = vi.fn<typeof fetch>();

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function successResponse(data: unknown): Response {
  return jsonResponse({
    statusCode: 200,
    success: true,
    message: 'Success',
    data,
  });
}

function unauthorizedResponse(): Response {
  return jsonResponse(
    { success: false, status: 401, message: 'Access token expired.' },
    401
  );
}

beforeAll(async () => {
  vi.stubEnv(
    'NEXT_PUBLIC_API_BASE_URL',
    'https://agri-smart-api-meud.onrender.com/api/v1'
  );
  ({ apiRequest } = await import('./api-client'));
});

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal('fetch', mockFetch);
  useAuthStore.getState().clearAccessToken();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(() => {
  vi.unstubAllEnvs();
});

describe('apiRequest', () => {
  it('does not refresh the session for a public request that returns 401', async () => {
    mockFetch.mockResolvedValueOnce(unauthorizedResponse());

    await expect(
      apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'farmer@example.com',
          password: 'invalid',
        }),
      })
    ).rejects.toMatchObject({ status: 401 });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('refreshes once and retries an authenticated request with the new bearer token', async () => {
    useAuthStore.getState().setAccessToken('expired-token');
    mockFetch
      .mockResolvedValueOnce(unauthorizedResponse())
      .mockResolvedValueOnce(successResponse({ accessToken: 'fresh-token' }))
      .mockResolvedValueOnce(successResponse([{ id: 'farm-1' }]));

    const farms = await apiRequest<Array<{ id: string }>>('/farms', {
      authenticated: true,
    });

    expect(farms).toEqual([{ id: 'farm-1' }]);
    expect(mockFetch).toHaveBeenCalledTimes(3);

    const firstRequest = mockFetch.mock.calls[0]?.[1];
    expect(new Headers(firstRequest?.headers).get('Authorization')).toBe(
      'Bearer expired-token'
    );

    const refreshRequest = mockFetch.mock.calls[1]?.[1];
    expect(refreshRequest?.credentials).toBe('include');
    expect(new Headers(refreshRequest?.headers).has('Authorization')).toBe(
      false
    );

    const retriedRequest = mockFetch.mock.calls[2]?.[1];
    expect(new Headers(retriedRequest?.headers).get('Authorization')).toBe(
      'Bearer fresh-token'
    );
    expect(useAuthStore.getState().accessToken).toBe('fresh-token');
  });

  it('leaves multipart content type to the browser for FormData requests', async () => {
    useAuthStore.getState().setAccessToken('valid-token');
    mockFetch.mockResolvedValueOnce(successResponse({ id: 'report-1' }));

    const formData = new FormData();
    formData.set('profileId', 'profile-1');

    await apiRequest('/disease-detection', {
      method: 'POST',
      authenticated: true,
      body: formData,
    });

    const request = mockFetch.mock.calls[0]?.[1];
    expect(new Headers(request?.headers).has('Content-Type')).toBe(false);
    expect(request?.credentials).toBe('include');
  });
});
