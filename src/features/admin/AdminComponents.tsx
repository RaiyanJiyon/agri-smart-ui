import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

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
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-agri-border pt-4"
    >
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
