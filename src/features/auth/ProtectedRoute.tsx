'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from './store';
import { useCurrentProfile } from '@/features/profile/queries';
import { ApiError } from '@/shared/api/api-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const role = useAuthStore((state) => state.identity?.role ?? null);
  const profileQuery = useCurrentProfile();

  useEffect(() => {
    if (
      profileQuery.isError &&
      profileQuery.error instanceof ApiError &&
      profileQuery.error.status === 401
    ) {
      useAuthStore.getState().clearAccessToken();
      queryClient.clear();
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (profileQuery.isSuccess && requireAdmin && role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [
    pathname,
    profileQuery.error,
    profileQuery.isError,
    profileQuery.isSuccess,
    queryClient,
    requireAdmin,
    role,
    router,
  ]);

  const isUnauthorized =
    profileQuery.isError &&
    profileQuery.error instanceof ApiError &&
    profileQuery.error.status === 401;
  if (
    profileQuery.isPending ||
    isUnauthorized ||
    (requireAdmin && role !== 'admin')
  ) {
    return (
      <div
        className="flex min-h-[50vh] items-center justify-center"
      >
        <Spinner
          className="size-6 text-[#21633A]"
          aria-label="Checking your session"
        />
      </div>
    );
  }
  if (profileQuery.isError) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-sm text-[#68756B]"
        role="alert"
      >
        <p>
          {profileQuery.error instanceof ApiError
            ? profileQuery.error.message
            : 'Unable to verify your session.'}
        </p>
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() => void profileQuery.refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }
  return children;
}
