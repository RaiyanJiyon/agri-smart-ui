import { z } from 'zod';

const clientEnvSchema = z.object({
  apiBaseUrl: z
    .string()
    .url('NEXT_PUBLIC_API_BASE_URL must be a valid URL.')
    .refine((value) => ['http:', 'https:'].includes(new URL(value).protocol), {
      message: 'NEXT_PUBLIC_API_BASE_URL must use HTTP or HTTPS.',
    })
    .refine(
      (value) =>
        new URL(value).pathname.replace(/\/+$/, '').endsWith('/api/v1'),
      'NEXT_PUBLIC_API_BASE_URL must include the /api/v1 API path.'
    ),
});

const result = clientEnvSchema.safeParse({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});

if (!result.success) {
  const issues = result.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');

  throw new Error(`Invalid client environment configuration: ${issues}`);
}

export const clientEnv = Object.freeze({
  apiBaseUrl: new URL(result.data.apiBaseUrl).toString().replace(/\/+$/, ''),
});
