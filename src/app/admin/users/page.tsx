'use client';

import { useDeferredValue, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Search, ShieldCheck, UserRound } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  AdminPageIntro,
  AdminPagination,
  AdminQueryState,
} from '@/features/admin/AdminComponents';
import {
  useAdminUser,
  useAdminUsers,
  useUpdateAdminUserStatus,
} from '@/features/admin/queries';
import type {
  AdminUser,
  AdminUserRole,
  AdminUserStatus,
} from '@/features/admin/types';

const pageSize = 20;
const statuses: AdminUserStatus[] = [
  'active',
  'inactive',
  'blocked',
  'suspended',
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<AdminUserRole | ''>('');
  const [status, setStatus] = useState<AdminUserStatus | ''>('');
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search.trim());
  const users = useAdminUsers({
    page,
    limit: pageSize,
    search: deferredSearch || undefined,
    role,
    status,
  });
  const updateStatus = useUpdateAdminUserStatus();

  function resetPage() {
    setPage(1);
  }

  return (
    <>
      <AdminPageIntro
        title="User management"
        description="Search platform accounts, inspect verification and sign-in details, and update account status."
      />
      <section className="rounded-panel border border-agri-border bg-agri-surface p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_180px]">
          <label className="relative block">
            <span className="sr-only">Search users by name or email</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-agri-text-muted"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Search name or email"
              className="ui-focus h-11 rounded-control border-agri-border bg-agri-surface pl-9 text-sm"
            />
          </label>
          <label className="block">
            <span className="sr-only">Filter by role</span>
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value as AdminUserRole | '');
                resetPage();
              }}
              className="ui-focus h-11 w-full rounded-control border border-agri-border bg-agri-surface px-3 text-sm text-agri-text"
            >
              <option value="">All roles</option>
              <option value="farmer">Farmer</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super admin</option>
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by account status</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdminUserStatus | '');
                resetPage();
              }}
              className="ui-focus h-11 w-full rounded-control border border-agri-border bg-agri-surface px-3 text-sm text-agri-text"
            >
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {titleCase(item)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="mt-5">
        <AdminQueryState
          pending={users.isPending}
          error={users.isError && !users.data}
          empty={Boolean(users.data && users.data.users.length === 0)}
          onRetry={() => void users.refetch()}
        >
          {users.data && users.data.users.length > 0 && (
            <section
              className="overflow-hidden rounded-panel border border-agri-border bg-agri-surface"
              aria-label="Users"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-agri-border px-4 py-3 sm:px-5">
                <h2 className="font-semibold">Platform accounts</h2>
                <p className="text-sm text-agri-text-muted">
                  {new Intl.NumberFormat().format(users.data.pagination.total)}{' '}
                  accounts
                </p>
              </div>
              {users.isError && (
                <p
                  role="status"
                  className="border-b border-agri-border bg-agri-pending-bg px-4 py-3 text-sm text-agri-pending-text"
                >
                  Couldn’t refresh the user list. Showing saved records.
                </p>
              )}
              <div className="divide-y divide-agri-border">
                {users.data.users.map((user) => (
                  <UserRow
                    key={user._id}
                    user={user}
                    pending={
                      updateStatus.isPending &&
                      updateStatus.variables?.userId === user._id
                    }
                    error={
                      updateStatus.isError &&
                      updateStatus.variables?.userId === user._id
                    }
                    onStatusChange={(nextStatus) =>
                      updateStatus.mutate({
                        userId: user._id,
                        status: nextStatus,
                      })
                    }
                  />
                ))}
              </div>
              <div className="p-4 sm:px-5">
                <AdminPagination
                  page={users.data.pagination.page}
                  totalPages={users.data.pagination.totalPages}
                  onChange={setPage}
                />
              </div>
            </section>
          )}
        </AdminQueryState>
      </div>
    </>
  );
}

function UserRow({
  user,
  pending,
  error,
  onStatusChange,
}: {
  user: AdminUser;
  pending: boolean;
  error: boolean;
  onStatusChange: (status: AdminUserStatus) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [nextStatus, setNextStatus] = useState<AdminUserStatus>(user.status);
  const details = useAdminUser(user._id, expanded);
  const canChangeStatus = user.role !== 'admin';
  return (
    <article className="px-4 py-4 sm:px-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_minmax(150px,0.7fr)_minmax(160px,0.8fr)_auto] lg:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-agri-field text-agri-focus">
            {user.profileImage ? (
              <Image
                src={user.profileImage}
                alt=""
                width={40}
                height={40}
                unoptimized
                className="size-10 rounded-full object-cover"
              />
            ) : (
              <UserRound className="size-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{user.name}</h3>
            <p className="truncate text-sm text-agri-text-muted">
              {user.email}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-agri-text-muted">
              {user.isEmailVerified ? (
                <ShieldCheck
                  className="size-3.5 text-agri-success-text"
                  aria-hidden="true"
                />
              ) : null}
              {user.isEmailVerified ? 'Email verified' : 'Email not verified'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-agri-text-muted">Role</span>
          <span className="font-medium">
            {titleCase(user.role.replace('_', ' '))}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span
            className={`rounded-pill px-2.5 py-1 text-xs font-semibold ${statusClass(user.status)}`}
          >
            {titleCase(user.status)}
          </span>
          <span className="text-xs text-agri-text-muted">
            Joined {formatDate(user.createdAt)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {error && (
            <span role="alert" className="w-full text-xs text-agri-error-text">
              Couldn’t update status.
            </span>
          )}
          {canChangeStatus ? (
            <>
              <label className="relative">
                <span className="sr-only">New status for {user.name}</span>
                <select
                  value={nextStatus}
                  disabled={pending}
                  onChange={(event) =>
                    setNextStatus(event.target.value as AdminUserStatus)
                  }
                  className="ui-focus min-h-10 appearance-none rounded-control border border-agri-border bg-agri-surface py-2 pr-8 pl-3 text-sm text-agri-text disabled:opacity-60"
                >
                  {statuses.map((item) => (
                    <option key={item} value={item}>
                      {titleCase(item)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-agri-text-muted"
                  aria-hidden="true"
                />
              </label>
              <button
                type="button"
                disabled={pending || nextStatus === user.status}
                onClick={() => onStatusChange(nextStatus)}
                className="ui-focus min-h-10 rounded-control bg-agri-forest px-3 text-sm font-semibold text-agri-surface hover:bg-agri-forest-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending ? 'Saving…' : 'Save status'}
              </button>
            </>
          ) : (
            <span className="text-xs text-agri-text-muted">
              Admin accounts are protected
            </span>
          )}
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="ui-focus inline-flex min-h-10 items-center gap-1 rounded-control px-2 text-sm font-medium text-agri-focus hover:bg-agri-field"
          >
            {expanded ? 'Hide details' : 'Details'}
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
              Loading account details…
            </p>
          ) : details.isError ? (
            <p role="alert" className="text-sm text-agri-error-text">
              Couldn’t load account details.
            </p>
          ) : details.data ? (
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <Detail
                label="Last sign-in"
                value={formatDateTime(details.data.lastLoginAt)}
              />
              <Detail
                label="Account created"
                value={formatDate(details.data.createdAt)}
              />
              <Detail
                label="Last updated"
                value={formatDate(details.data.updatedAt)}
              />
            </dl>
          ) : null}
        </div>
      )}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-agri-text-muted">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}

function titleCase(value: string) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function formatDateTime(value?: string) {
  if (!value) return 'No sign-in recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

function statusClass(status: AdminUserStatus) {
  if (status === 'active') return 'bg-agri-success-bg text-agri-success-text';
  if (status === 'blocked') return 'bg-agri-error-bg text-agri-error-text';
  if (status === 'suspended')
    return 'bg-agri-pending-bg text-agri-pending-text';
  return 'bg-agri-field text-agri-text-muted';
}
