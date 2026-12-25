'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logout } from '@/features/auth/api';
import { useAuthStore } from '@/features/auth/store';
import { NotificationsPanel } from '@/features/notifications/NotificationsPanel';
import type { ReactNode } from 'react';

const navigation = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/activity', label: 'Audit activity', icon: Activity },
  { href: '/admin/ai-usage', label: 'AI usage', icon: BarChart3 },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const identity = useAuthStore((state) => state.identity);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      queryClient.clear();
      router.replace('/login');
      router.refresh();
    }
  }

  return (
    <div className="min-h-svh bg-agri-canvas text-agri-text lg:flex">
      <aside className="flex flex-col border-b border-agri-border bg-agri-forest text-agri-surface lg:fixed lg:inset-y-0 lg:z-30 lg:w-64 lg:border-b-0 lg:border-r lg:border-agri-surface/10">
        <Link
          href="/admin"
          className="ui-focus flex h-16 items-center gap-3 px-5 text-lg font-semibold tracking-tight"
        >
          <Image
            src="/assets/agrismart_logo.png"
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full object-cover"
          />
          <span>AgriSmart</span>
          <span className="ml-auto rounded-pill border border-agri-surface/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-agri-surface/70 lg:ml-0">
            Admin
          </span>
        </Link>

        <nav aria-label="Admin navigation" className="px-3 pb-3 lg:py-6">
          <p className="mb-2 hidden px-3 text-xs font-medium uppercase tracking-[0.12em] text-agri-surface/55 lg:block">
            Platform
          </p>
          <div className="flex gap-1 overflow-x-auto lg:flex-col">
            {navigation.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`ui-focus flex min-h-10 shrink-0 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors ${active ? 'bg-agri-field text-agri-forest' : 'text-agri-surface/75 hover:bg-agri-surface/10 hover:text-agri-surface'}`}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="mt-auto hidden space-y-2 p-3 lg:block">
          <Link
            href="/dashboard"
            className="ui-focus flex min-h-10 items-center gap-3 rounded-control px-3 text-sm text-agri-surface/75 hover:bg-agri-surface/10 hover:text-agri-surface"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Farmer workspace
          </Link>
          <div className="flex items-center gap-3 rounded-row border border-agri-surface/15 bg-agri-surface/5 px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-agri-field text-sm font-semibold text-agri-forest">
              {(identity?.name || identity?.email || 'A').slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {identity?.name || 'Administrator'}
              </span>
              <span className="block truncate text-xs text-agri-surface/65">
                {identity?.email}
              </span>
            </span>
            <button
              type="button"
              aria-label="Log out"
              onClick={handleLogout}
              className="ui-focus flex size-9 shrink-0 items-center justify-center rounded-control text-agri-surface/75 hover:bg-agri-surface/10 hover:text-agri-surface"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-agri-border bg-agri-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-agri-text-muted">
            <ShieldCheck className="size-4 shrink-0 text-agri-focus" aria-hidden="true" />
            <span className="truncate">Platform administration</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="ui-focus hidden min-h-10 items-center gap-2 rounded-control px-3 text-sm font-medium text-agri-text hover:bg-agri-field sm:inline-flex lg:hidden"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Workspace
            </Link>
            <NotificationsPanel />
            <button
              type="button"
              aria-label="Log out"
              onClick={handleLogout}
              className="ui-focus flex size-10 items-center justify-center rounded-control text-agri-text hover:bg-agri-field lg:hidden"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminPageIntro({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-agri-text sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-agri-text-muted sm:text-base">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function AdminQueryState({
  pending,
  error,
  empty,
  onRetry,
  children,
}: {
  pending: boolean;
  error: boolean;
  empty?: boolean;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (pending) {
    return (
      <div role="status" aria-label="Loading admin data" className="space-y-3">
        <div className="h-24 animate-pulse rounded-panel border border-agri-border bg-agri-field/70" />
        <div className="h-64 animate-pulse rounded-panel border border-agri-border bg-agri-field/70" />
      </div>
    );
  }
  if (error) {
    return (
      <section className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Couldn’t load this view</h2>
        <p role="alert" className="mt-2 text-sm text-agri-error-text">
          The admin API didn’t return the requested data.
        </p>
        <Button
          type="button"
          variant="outline"
          className="ui-focus mt-4 min-h-10 rounded-control border-agri-border"
          onClick={onRetry}
        >
          Try again
        </Button>
      </section>
    );
  }
  if (empty) {
    return (
      <div className="rounded-panel border border-agri-border bg-agri-surface px-5 py-12 text-center">
        <p className="font-semibold">No records found</p>
        <p className="mt-1 text-sm text-agri-text-muted">
          Try a different filter or check back later.
        </p>
      </div>
    );
  }
  return children;
}

export function AdminPagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-agri-border pt-4">
      <p className="text-sm text-agri-text-muted">
        Page <span className="font-semibold text-agri-text">{page}</span> of{' '}
        <span className="font-semibold text-agri-text">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="ui-focus min-h-10 rounded-control border-agri-border"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          className="ui-focus min-h-10 rounded-control border-agri-border"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
