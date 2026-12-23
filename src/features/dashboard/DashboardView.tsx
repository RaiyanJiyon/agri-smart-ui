'use client';

import { ArrowUpRight, Bot, Microscope, Sprout, Tractor } from 'lucide-react';
import Link from 'next/link';
import { ApiError } from '@/shared/api/api-error';
import { useAuthStore } from '@/features/auth/store';
import { AppShell } from '@/features/shared/AppShell';
import { Button } from '@/components/ui/button';
import { useDashboardSummary } from './queries';
import type { DashboardSummary } from './types';

type ActivityStatus =
  'Pending' | 'Processing' | 'Completed' | 'Failed' | 'Active';

const statusClasses: Record<ActivityStatus, string> = {
  Pending: 'bg-agri-pending-bg text-agri-pending-text',
  Processing: 'bg-agri-pending-bg text-agri-pending-text',
  Completed: 'bg-agri-success-bg text-agri-success-text',
  Failed: 'bg-agri-error-bg text-agri-error-text',
  Active: 'bg-agri-field text-agri-text',
};

function StatusLabel({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}

function activityStatus(status: string): ActivityStatus {
  return (status.charAt(0).toUpperCase() + status.slice(1)) as ActivityStatus;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function getActivities(summary: DashboardSummary) {
  return [
    ...summary.recentRecommendations.map((item) => ({
      id: `recommendation-${item._id}`,
      text: item.recommendationResult?.recommendedCrops[0]
        ? `Crop recommendation: ${item.recommendationResult.recommendedCrops[0]}`
        : `Crop recommendation for ${item.inputParameters.location}`,
      timestamp: item.requestedAt,
      status: activityStatus(item.processingStatus),
    })),
    ...summary.recentDiseaseReports.map((item) => ({
      id: `disease-${item._id}`,
      text: item.diagnosisResult?.disease
        ? `Disease detected: ${item.diagnosisResult.disease}`
        : 'Plant health report',
      timestamp: item.requestedAt,
      status: activityStatus(item.processingStatus),
    })),
    ...summary.recentConversations.map((item) => ({
      id: `conversation-${item._id}`,
      text: `Assistant conversation: ${item.title}`,
      timestamp: item.lastActivityAt,
      status: activityStatus(item.status),
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 8);
}

function DashboardLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading dashboard"
      aria-busy="true"
    >
      <div
        className="h-8 w-56 rounded-control agri-skeleton"
        aria-hidden="true"
      />
      <div
        className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4"
        aria-hidden="true"
      >
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 rounded-panel border border-agri-border agri-skeleton"
          />
        ))}
      </div>
      <div
        className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]"
        aria-hidden="true"
      >
        <div className="h-64 rounded-panel border border-agri-border agri-skeleton" />
        <div className="h-48 rounded-panel border border-agri-border agri-skeleton" />
      </div>
    </div>
  );
}

export function DashboardView() {
  const dashboard = useDashboardSummary();
  const identity = useAuthStore((state) => state.identity);
  const firstName = dashboard.data?.profile?.firstName || identity?.name;

  return (
    <AppShell title="Dashboard">
      <div
        data-dashboard-layout
        className="mx-auto max-w-[1440px] space-y-6 sm:space-y-8"
      >
        {dashboard.isPending ? (
          <DashboardLoading />
        ) : dashboard.isError && !dashboard.data ? (
          <section
            className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6"
            aria-labelledby="dashboard-error-title"
          >
            <h2
              id="dashboard-error-title"
              className="text-lg font-semibold text-agri-text"
            >
              Dashboard unavailable
            </h2>
            <p role="alert" className="mt-2 text-sm text-agri-error-text">
              {dashboard.error instanceof ApiError
                ? dashboard.error.message
                : 'Unable to load your dashboard.'}
            </p>
            <Button
              type="button"
              variant="outline"
              className="ui-press ui-focus mt-4 h-10 rounded-control border-agri-border text-agri-text hover:bg-agri-field"
              onClick={() => void dashboard.refetch()}
            >
              <span>Try again</span>
            </Button>
          </section>
        ) : (
          <>
            {dashboard.isError && (
              <p
                role="status"
                className="rounded-row border border-agri-pending-text/20 bg-agri-pending-bg px-4 py-3 text-sm text-agri-pending-text"
              >
                Couldn’t refresh your dashboard. Showing the last saved data.
              </p>
            )}
            <DashboardData
              summary={dashboard.data}
              greeting={
                firstName ? `Welcome back, ${firstName}` : 'Farm overview'
              }
            />
          </>
        )}
      </div>
    </AppShell>
  );
}

function DashboardData({
  summary,
  greeting,
}: {
  summary: DashboardSummary;
  greeting: string;
}) {
  const farmUnits = new Set(summary.farms.map((farm) => farm.areaUnit));
  const farmAreaNote =
    farmUnits.size === 1 && summary.farms.length > 0
      ? `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(summary.farms.reduce((total, farm) => total + farm.area, 0))} ${summary.farms[0]?.areaUnit} tracked`
      : summary.farms.length > 1
        ? `${summary.farms.length} farm records`
        : null;
  const stats = [
    {
      label: 'Recent recommendations',
      value: summary.recentRecommendations.length,
      icon: Sprout,
      note: null,
    },
    {
      label: 'Recent disease reports',
      value: summary.recentDiseaseReports.length,
      icon: Microscope,
      note: null,
    },
    {
      label: 'Farms',
      value: summary.farms.length,
      icon: Tractor,
      note: farmAreaNote,
    },
    {
      label: 'Recent conversations',
      value: summary.recentConversations.length,
      icon: Bot,
      note: null,
    },
  ];
  const activities = getActivities(summary);

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-2xl font-semibold leading-8 tracking-[-0.02em] text-agri-text">
          {greeting}
        </h1>
        <Link
          href="/crop-recommendation"
          className="ui-press ui-focus inline-flex min-h-11 items-center justify-center gap-3 rounded-control bg-agri-forest px-4 py-2 text-sm font-semibold text-agri-surface hover:bg-agri-forest-hover max-[280px]:gap-2 max-[280px]:px-2 lg:min-w-60"
        >
          <Sprout className="size-5 shrink-0" aria-hidden="true" />
          <span className="max-[280px]:min-w-0 max-[280px]:flex-1 max-[280px]:text-center">
            Get a crop recommendation
          </span>
          <ArrowUpRight
            className="size-4 shrink-0 max-[280px]:hidden"
            aria-hidden="true"
          />
        </Link>
      </div>

      <section
        className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 xl:grid-cols-4"
        aria-label="Farm statistics"
      >
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="flex min-h-32 flex-col justify-between gap-5 rounded-panel border border-agri-border bg-agri-surface p-4 sm:p-5"
          >
            <div className="flex items-center gap-2.5 text-agri-text-muted">
              <stat.icon
                className="size-4 shrink-0 text-agri-forest"
                aria-hidden="true"
              />
              <span className="text-label leading-5 font-medium">
                {stat.label}
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <p className="text-[30px] leading-9 font-semibold tabular-nums text-agri-text">
                {stat.value}
              </p>
              {stat.note && (
                <p className="pb-1 text-right text-xs leading-4 text-agri-text-muted">
                  {stat.note}
                </p>
              )}
            </div>
          </article>
        ))}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <section
          className="overflow-hidden rounded-panel border border-agri-border bg-agri-surface"
          aria-labelledby="recent-activity-heading"
        >
          <div className="flex min-h-16 items-center border-b border-agri-border px-4 sm:px-5">
            <h3
              id="recent-activity-heading"
              className="text-lg font-semibold text-agri-text"
            >
              Recent activity
            </h3>
          </div>
          {activities.length === 0 ? (
            <div className="flex min-h-32 flex-col items-start justify-center gap-2 px-4 py-6 sm:px-5">
              <p className="text-sm font-medium text-agri-text">
                No activity yet
              </p>
              <Link
                href="/farms"
                className="ui-dim ui-focus inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-agri-forest underline decoration-agri-border underline-offset-4 hover:decoration-agri-forest"
              >
                <span>Add your first farm</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-agri-border">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium leading-5 text-agri-text">
                      {activity.text}
                    </p>
                    <time
                      className="mt-1 block text-xs leading-4 text-agri-text-muted"
                      dateTime={activity.timestamp}
                    >
                      {formatDate(activity.timestamp)}
                    </time>
                  </div>
                  <StatusLabel status={activity.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="quick-actions-heading">
          <h3
            id="quick-actions-heading"
            className="mb-2 text-lg font-semibold text-agri-text"
          >
            Quick actions
          </h3>
          <div className="divide-y divide-agri-border">
            <QuickAction
              href="/disease-detection"
              title="Check plant health"
              copy="Review a crop image for signs of disease."
              icon={<Microscope className="size-5" aria-hidden="true" />}
            />
            <QuickAction
              href="/farms"
              title="Manage your farms"
              icon={<Tractor className="size-5" aria-hidden="true" />}
            />
          </div>
        </section>
      </div>
    </>
  );
}

function QuickAction({
  href,
  title,
  copy,
  icon,
}: {
  href: string;
  title: string;
  copy?: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="ui-dim ui-focus flex min-h-16 items-center gap-3 rounded-row px-3 py-3 text-agri-text hover:bg-agri-field/70"
    >
      <span className="shrink-0 text-agri-forest">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-5">{title}</span>
        {copy && (
          <span className="mt-1 block text-xs leading-4 text-agri-text-muted">
            {copy}
          </span>
        )}
      </span>
      <ArrowUpRight
        className="size-4 shrink-0 text-agri-text-muted"
        aria-hidden="true"
      />
    </Link>
  );
}
