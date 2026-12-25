'use client';

import { useState } from 'react';
import { Activity, ChevronDown, UserRound } from 'lucide-react';
import {
  AdminPageIntro,
  AdminPagination,
  AdminQueryState,
} from '@/features/admin/AdminComponents';
import { useAdminActivities, useAdminActivity } from '@/features/admin/queries';
import type {
  AdminActivity,
  AdminActivityAction,
} from '@/features/admin/types';

const pageSize = 25;
const actions: AdminActivityAction[] = [
  'view_user',
  'view_users',
  'block_user',
  'unblock_user',
  'deactivate_user',
  'activate_user',
  'update_user_status',
  'view_dashboard_statistics',
  'view_ai_usage_statistics',
];

export default function AdminActivityPage() {
  const [action, setAction] = useState<AdminActivityAction | ''>('');
  const [page, setPage] = useState(1);
  const activity = useAdminActivities({ page, limit: pageSize, action });

  return (
    <>
      <AdminPageIntro
        title="Audit activity"
        description="Review administrative access and account status changes recorded by the platform."
      />
      <section className="mb-5 flex flex-col gap-3 rounded-panel border border-agri-border bg-agri-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="font-semibold">Recorded actions</h2>
          <p className="mt-1 text-sm text-agri-text-muted">
            Activity appears here when an admin endpoint records an audit event.
          </p>
        </div>
        <label className="w-full sm:w-60">
          <span className="sr-only">Filter activity by action</span>
          <select
            value={action}
            onChange={(event) => {
              setAction(event.target.value as AdminActivityAction | '');
              setPage(1);
            }}
            className="ui-focus h-11 w-full rounded-control border border-agri-border bg-agri-surface px-3 text-sm text-agri-text"
          >
            <option value="">All actions</option>
            {actions.map((item) => (
              <option key={item} value={item}>
                {actionLabel(item)}
              </option>
            ))}
          </select>
        </label>
      </section>
      <AdminQueryState
        pending={activity.isPending}
        error={activity.isError && !activity.data}
        empty={Boolean(activity.data && activity.data.activities.length === 0)}
        onRetry={() => void activity.refetch()}
      >
        {activity.data && activity.data.activities.length > 0 && (
          <section
            className="overflow-hidden rounded-panel border border-agri-border bg-agri-surface"
            aria-label="Administrative activity"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-agri-border px-4 py-3 sm:px-5">
              <h2 className="font-semibold">Activity log</h2>
              <p className="text-sm text-agri-text-muted">
                {new Intl.NumberFormat().format(activity.data.pagination.total)}{' '}
                records
              </p>
            </div>
            {activity.isError && (
              <p
                role="status"
                className="border-b border-agri-border bg-agri-pending-bg px-4 py-3 text-sm text-agri-pending-text"
              >
                Couldn’t refresh the audit log. Showing saved records.
              </p>
            )}
            <div className="divide-y divide-agri-border">
              {activity.data.activities.map((item) => (
                <ActivityRow key={item._id} item={item} />
              ))}
            </div>
            <div className="p-4 sm:px-5">
              <AdminPagination
                page={activity.data.pagination.page}
                totalPages={activity.data.pagination.totalPages}
                onChange={setPage}
              />
            </div>
          </section>
        )}
      </AdminQueryState>
    </>
  );
}

function ActivityRow({ item }: { item: AdminActivity }) {
  const [expanded, setExpanded] = useState(false);
  const details = useAdminActivity(item._id, expanded);
  return (
    <article className="px-4 py-4 sm:px-5">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(180px,0.65fr)_auto] md:items-center">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-control bg-agri-field text-agri-focus">
            {item.targetUserId ? (
              <UserRound className="size-4" aria-hidden="true" />
            ) : (
              <Activity className="size-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold">
              {actionLabel(item.action)}
            </h3>
            <p className="mt-1 break-words text-sm text-agri-text-muted">
              {item.targetUserId
                ? `${item.targetUserId.name} · ${item.targetUserId.email}`
                : 'Platform-level action'}
            </p>
          </div>
        </div>
        <div className="min-w-0 text-sm">
          <p className="text-xs text-agri-text-muted">Administrator</p>
          <p className="mt-1 truncate font-medium">{item.adminId.name}</p>
          <p className="truncate text-agri-text-muted">{item.adminId.email}</p>
        </div>
        <div className="flex items-center justify-between gap-2 md:justify-end">
          <time
            className="text-xs text-agri-text-muted"
            dateTime={item.createdAt}
          >
            {formatDate(item.createdAt)}
          </time>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="ui-focus inline-flex min-h-10 items-center gap-1 rounded-control px-2 text-sm font-medium text-agri-focus hover:bg-agri-field"
          >
            {expanded ? 'Hide' : 'Details'}
            <ChevronDown
              className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="mt-4 rounded-row bg-agri-canvas p-4" aria-live="polite">
          {details.isPending ? (
            <p role="status" className="text-sm text-agri-text-muted">
              Loading activity details…
            </p>
          ) : details.isError ? (
            <p role="alert" className="text-sm text-agri-error-text">
              Couldn’t load activity details.
            </p>
          ) : details.data ? (
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-agri-text-muted">Target account</dt>
                <dd className="mt-1 break-words font-medium">
                  {details.data.targetUserId
                    ? `${details.data.targetUserId.name} · ${details.data.targetUserId.email}`
                    : 'No target account'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-agri-text-muted">IP address</dt>
                <dd className="mt-1 break-all font-medium">
                  {details.data.ipAddress || 'Not recorded'}
                </dd>
              </div>
              {details.data.metadata &&
                Object.keys(details.data.metadata).length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-agri-text-muted">
                      Action metadata
                    </dt>
                    <dd className="mt-1 overflow-x-auto rounded-control border border-agri-border bg-agri-surface p-3">
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-5">
                        {JSON.stringify(details.data.metadata, null, 2)}
                      </pre>
                    </dd>
                  </div>
                )}
            </dl>
          ) : null}
        </div>
      )}
    </article>
  );
}

function actionLabel(value: AdminActivityAction) {
  const labels: Record<AdminActivityAction, string> = {
    view_user: 'Viewed a user account',
    view_users: 'Viewed the user directory',
    block_user: 'Blocked a user account',
    unblock_user: 'Unblocked a user account',
    deactivate_user: 'Deactivated a user account',
    activate_user: 'Activated a user account',
    update_user_status: 'Updated user status',
    view_dashboard_statistics: 'Viewed platform statistics',
    view_ai_usage_statistics: 'Viewed AI usage statistics',
  };
  return labels[value];
}

function formatDate(value?: string) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}
