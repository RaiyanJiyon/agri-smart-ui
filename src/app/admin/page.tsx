'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  Microscope,
  Sprout,
  Users,
} from 'lucide-react';
import {
  AdminPageIntro,
  AdminQueryState,
} from '@/features/admin/AdminComponents';
import {
  useAdminAIUsageStatistics,
  useAdminDashboardStatistics,
} from '@/features/admin/queries';

const number = new Intl.NumberFormat();

export default function AdminOverviewPage() {
  const stats = useAdminDashboardStatistics();
  const aiUsage = useAdminAIUsageStatistics();

  return (
    <>
      <AdminPageIntro
        title="Platform overview"
        description="A current view of AgriSmart accounts and agricultural AI activity."
      />
      <AdminQueryState
        pending={stats.isPending}
        error={stats.isError && !stats.data}
        onRetry={() => void stats.refetch()}
      >
        {stats.data && (
          <div className="space-y-6">
            {stats.isError && (
              <p
                role="status"
                className="rounded-row border border-agri-pending-text/20 bg-agri-pending-bg px-4 py-3 text-sm text-agri-pending-text"
              >
                Couldn’t refresh platform totals. Showing the last saved data.
              </p>
            )}
            <section
              aria-label="Platform statistics"
              className="grid gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4"
            >
              <Metric
                label="Registered users"
                value={stats.data.totalUsers}
                icon={Users}
              />
              <Metric
                label="Active users"
                value={stats.data.activeUsers}
                icon={Users}
              />
              <Metric
                label="Crop recommendations"
                value={stats.data.totalCropRecommendations}
                icon={Sprout}
              />
              <Metric
                label="Disease analyses"
                value={stats.data.totalDiseaseAnalyses}
                icon={Microscope}
              />
            </section>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
              <section className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Bot
                        className="size-5 text-agri-focus"
                        aria-hidden="true"
                      />
                      <h2 className="text-lg font-semibold">AI usage</h2>
                    </div>
                    <p className="mt-1 text-sm text-agri-text-muted">
                      Recorded model requests across AgriSmart.
                    </p>
                  </div>
                  <Link
                    href="/admin/ai-usage"
                    className="ui-focus inline-flex min-h-10 items-center gap-2 rounded-control px-3 text-sm font-semibold text-agri-focus hover:bg-agri-field"
                  >
                    View details{' '}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                {aiUsage.data ? (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-row bg-agri-canvas p-4">
                      <p className="text-sm text-agri-text-muted">
                        Total requests
                      </p>
                      <p className="mt-2 text-3xl font-semibold tabular-nums">
                        {number.format(aiUsage.data.totalRequests)}
                      </p>
                    </div>
                    <div className="rounded-row bg-agri-canvas p-4">
                      <p className="text-sm text-agri-text-muted">
                        Platform recorded
                      </p>
                      <p className="mt-2 text-3xl font-semibold tabular-nums">
                        {number.format(stats.data.totalAiRequests)}
                      </p>
                    </div>
                    <OperationList values={aiUsage.data.byOperation} />
                  </div>
                ) : aiUsage.isPending ? (
                  <p
                    role="status"
                    className="mt-6 text-sm text-agri-text-muted"
                  >
                    Loading AI usage…
                  </p>
                ) : (
                  <p role="alert" className="mt-6 text-sm text-agri-error-text">
                    AI usage statistics are unavailable.{' '}
                    <button
                      type="button"
                      className="ui-focus rounded-control font-semibold underline underline-offset-2"
                      onClick={() => void aiUsage.refetch()}
                    >
                      Retry
                    </button>
                  </p>
                )}
              </section>

              <section className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Activity
                    className="size-5 text-agri-focus"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-semibold">Administration</h2>
                </div>
                <p className="mt-1 text-sm text-agri-text-muted">
                  Review accounts and trace administrative changes.
                </p>
                <div className="mt-5 divide-y divide-agri-border border-y border-agri-border">
                  <AdminLink
                    href="/admin/users"
                    title="Manage users"
                    description="Search accounts and update user status."
                  />
                  <AdminLink
                    href="/admin/activity"
                    title="Review audit activity"
                    description="Inspect recorded administrative actions."
                  />
                </div>
              </section>
            </div>
          </div>
        )}
      </AdminQueryState>
    </>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Users;
}) {
  return (
    <article className="flex min-h-32 flex-col justify-between gap-5 rounded-panel border border-agri-border bg-agri-surface p-4 sm:p-5">
      <div className="flex items-center gap-2.5 text-agri-text-muted">
        <Icon className="size-4 shrink-0 text-agri-focus" aria-hidden="true" />
        <h2 className="text-label font-medium leading-5">{label}</h2>
      </div>
      <p className="text-3xl font-semibold tabular-nums tracking-tight">
        {number.format(value)}
      </p>
    </article>
  );
}

function OperationList({
  values,
}: {
  values: {
    chat: number;
    cropRecommendation: number;
    diseaseDetection: number;
  };
}) {
  const rows = [
    ['Assistant conversations', values.chat],
    ['Crop recommendations', values.cropRecommendation],
    ['Disease detection', values.diseaseDetection],
  ] as const;
  return (
    <div className="sm:col-span-2">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-agri-text-muted">
        Requests by service
      </h3>
      <dl className="divide-y divide-agri-border">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 py-2.5 text-sm"
          >
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">
              {number.format(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function AdminLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="ui-focus group flex items-center justify-between gap-4 py-4"
    >
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="mt-1 block text-sm text-agri-text-muted">
          {description}
        </span>
      </span>
      <ArrowRight
        className="size-4 shrink-0 text-agri-focus transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
