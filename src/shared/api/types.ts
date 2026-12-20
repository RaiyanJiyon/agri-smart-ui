export interface ApiErrorSource {
  path: string | number;
  message: string;
}

export interface ApiSuccessEnvelope<T> {
  statusCode: number;
  success: true;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface ApiErrorEnvelope {
  success: false;
  status: number;
  message: string;
  errorSources?: ApiErrorSource[];
  retryAfter?: number;
  stack?: string;
}
