'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from './store';
import { apiRequest } from '@/shared/api/api-client';
import type { Profile } from '@/features/profile/api';
import { queryKeys } from '@/shared/api/query-keys';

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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void apiRequest<Profile>('/profile/me', { authenticated: true })
      .then((profile) => {
        if (!active) return;
        queryClient.setQueryData(queryKeys.profile.current, profile);
        const currentRole = useAuthStore.getState().identity?.role;
        if (requireAdmin && currentRole !== 'admin') {
          router.replace('/dashboard');
          return;
        }
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        useAuthStore.getState().clearAccessToken();
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      });
    return () => {
      active = false;
    };
  }, [pathname, queryClient, requireAdmin, router]);

  if (!ready || (requireAdmin && role !== 'admin')) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#68756B]" role="status">
        Checking your session…
      </div>
    );
  }
  return children;
}
