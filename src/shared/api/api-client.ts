'use client';

import { clientEnv } from '../../config/env';
import { readStoredAccessToken, useAuthStore } from '../../features/auth/store';
import { ApiError } from './api-error';
import type { ApiErrorSource } from './types';

type ApiRequestOptions = Omit<RequestInit, 'credentials' | 'headers'> & {
  authenticated?: boolean;
  headers?: HeadersInit;
};

let refreshPromise: Promise<string> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isApiErrorSource(value: unknown): value is ApiErrorSource {
  return (
    isRecord(value) &&
    (typeof value.path === 'string' || typeof value.path === 'number') &&
    typeof value.message === 'string'
  );
}

async function readResponseBody(response: Response): Promise<unknown> {
  const body = await response.text();

  if (!body) {
    return null;
  }

  try {
    return JSON.parse(body) as unknown;
  } catch {
    if (response.ok) {
      throw new ApiError(
        response.status,
        'The API returned an invalid JSON response.'
      );
    }

    return null;
  }
}

function createApiError(response: Response, body: unknown): ApiError {
  const errorBody = isRecord(body) ? body : {};
  const errorSources = Array.isArray(errorBody.errorSources)
    ? errorBody.errorSources.filter(isApiErrorSource)
    : [];
  const bodyRetryAfter =
    typeof errorBody.retryAfter === 'number' ? errorBody.retryAfter : undefined;
  const headerRetryAfter = Number(response.headers.get('Retry-After'));
  const retryAfter =
    bodyRetryAfter ??
    (Number.isFinite(headerRetryAfter) && headerRetryAfter > 0
      ? headerRetryAfter
      : undefined);
  const message =
    typeof errorBody.message === 'string'
      ? errorBody.message
      : `API request failed with status ${response.status}.`;

  return new ApiError(response.status, message, errorSources, retryAfter);
}

function unwrapSuccess<T>(response: Response, body: unknown): T {
  if (isRecord(body) && body.success === false) {
    throw createApiError(response, body);
  }

  if (isRecord(body) && body.success === true) {
    if (!('data' in body)) {
      throw new ApiError(
        response.status,
        'The API success response is missing data.'
      );
    }

    return body.data as T;
  }

  return body as T;
}

function createApiUrl(path: string): string {
  return `${clientEnv.apiBaseUrl}/${path.replace(/^\/+/, '')}`;
}

async function requestNewAccessToken(): Promise<string> {
  try {
    const response = await fetch(createApiUrl('/auth/refresh-token'), {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    const body = await readResponseBody(response);

    if (!response.ok) {
      throw createApiError(response, body);
    }

    const data = unwrapSuccess<unknown>(response, body);
    const accessToken =
      isRecord(data) && typeof data.accessToken === 'string'
        ? data.accessToken
        : null;

    if (!accessToken) {
      throw new ApiError(
        502,
        'The refresh endpoint returned an invalid access token.'
      );
    }

    useAuthStore.getState().setAccessToken(accessToken);
    return accessToken;
  } catch (error) {
    useAuthStore.getState().clearAccessToken();
    throw error;
  }
}

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = requestNewAccessToken().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    authenticated = false,
    headers: suppliedHeaders,
    ...requestOptions
  } = options;
  const headers = new Headers(suppliedHeaders);
  const body = requestOptions.body;
  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  if (
    body !== undefined &&
    body !== null &&
    !isFormData &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  let accessTokenAtRequest = authenticated
    ? useAuthStore.getState().accessToken
    : null;
  if (authenticated && !accessTokenAtRequest) {
    accessTokenAtRequest = readStoredAccessToken();
    if (accessTokenAtRequest) {
      useAuthStore.getState().setAccessToken(accessTokenAtRequest);
    }
  }

  if (accessTokenAtRequest) {
    headers.set('Authorization', `Bearer ${accessTokenAtRequest}`);
  }

  const sendRequest = (requestHeaders: Headers) =>
    fetch(createApiUrl(path), {
      ...requestOptions,
      headers: requestHeaders,
      credentials: 'include',
    });

  let response = await sendRequest(headers);

  if (response.status === 401 && authenticated) {
    const latestAccessToken = useAuthStore.getState().accessToken;
    const accessToken =
      latestAccessToken && latestAccessToken !== accessTokenAtRequest
        ? latestAccessToken
        : await refreshAccessToken();

    const retryHeaders = new Headers(headers);
    retryHeaders.set('Authorization', `Bearer ${accessToken}`);
    response = await sendRequest(retryHeaders);
  }

  const responseBody = await readResponseBody(response);

  if (!response.ok) {
    throw createApiError(response, responseBody);
  }

  return unwrapSuccess<T>(response, responseBody);
}
