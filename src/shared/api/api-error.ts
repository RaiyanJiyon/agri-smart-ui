import type { ApiErrorSource } from './types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errorSources: readonly ApiErrorSource[] = [],
    readonly retryAfter?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
