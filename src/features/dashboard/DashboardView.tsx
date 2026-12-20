'use client';

import {
  ArrowUpRight,
  Bot,
  CalendarDays,
  Microscope,
  Sprout,
  Tractor,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AppShell } from '@/features/shared/AppShell';
import { cardClass } from '@/features/shared/shared';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/shared/api/api-error';
import { useAuthStore } from '@/features/auth/store';
import { useDashboardSummary } from './queries';
import type { DashboardSummary } from './types';

type ActivityStatus =
  'Pending' | 'Processing' | 'Completed' | 'Failed' | 'Active';

const statusClasses: Record<ActivityStatus, string> = {
  Pending: 'bg-[#FFF1D6] text-[#8A5A16]',
  Processing: 'bg-[#FFF1D6] text-[#8A5A16]',
  Completed: 'bg-[#E2F2E8] text-[#21633A]',
  Failed: 'bg-[#FDECEA] text-[#B42318]',
  Active: 'bg-[#E7EBDA] text-[#1F3527]',
};

function StatusLabel({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}

function activityStatus(status: string): ActivityStatus {
  return (status.charAt(0).toUpperCase() + status.slice(1)) as ActivityStatus;
}

function formatDate(value: string) {
  return new Date(value).toISOString().slice(0, 10);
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
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      role="status"
      aria-label="Loading dashboard"
    >
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className={`${cardClass} h-36 animate-pulse bg-[#F2F4EA]`}
        />
      ))}
    </div>
  );
}

export function DashboardView() {
  const dashboard = useDashboardSummary();
  const identity = useAuthStore((state) => state.identity);

  return (
    <AppShell title="Dashboard">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#68756B]">Farm overview</p>
            <h2 className="mt-1 text-2xl font-semibold text-[#132A1D] sm:text-3xl">
              Welcome back,{' '}
              {dashboard.data?.profile?.firstName || identity?.name || 'farmer'}{' '}
              <span aria-hidden="true">👋</span>
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#68756B]">
            <CalendarDays className="size-4 text-[#132A1D]" /> Your farm
            activity
          </div>
        </div>

        {dashboard.isPending ? (
          <DashboardLoading />
        ) : dashboard.isError && !dashboard.data ? (
          <div className={`${cardClass} p-6`}>
            <p role="alert" className="text-sm text-[#B42318]">
              {dashboard.error instanceof ApiError
                ? dashboard.error.message
                : 'Unable to load your dashboard.'}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-full"
              onClick={() => void dashboard.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            {dashboard.isError && (
              <p role="status" className="mb-4 text-sm text-[#8A5A16]">
                Couldn’t refresh your dashboard. Showing the last saved data.
              </p>
            )}
            <DashboardData summary={dashboard.data} />
          </>
        )}
      </div>
    </AppShell>
  );
}

function DashboardData({ summary }: { summary: DashboardSummary }) {
  const farmUnits = new Set(summary.farms.map((farm) => farm.areaUnit));
  const farmAreaNote =
    farmUnits.size === 1 && summary.farms.length > 0
      ? `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(summary.farms.reduce((total, farm) => total + farm.area, 0))} ${summary.farms[0]?.areaUnit} tracked`
      : summary.farms.length > 0
        ? `${summary.farms.length} farm records`
        : 'Add your first farm';
  const stats = [
    {
      label: 'Recent recommendations',
      value: summary.recentRecommendations.length,
      icon: Sprout,
      note: 'Latest records',
    },
    {
      label: 'Recent disease reports',
      value: summary.recentDiseaseReports.length,
      icon: Microscope,
      note: 'Latest records',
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
      note: 'Latest records',
    },
  ];
  const activities = getActivities(summary);
  const fullName = [summary.profile?.firstName, summary.profile?.lastName]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Farm statistics"
      >
        {stats.map((stat) => (
          <article key={stat.label} className={`${cardClass} p-5 shadow-sm`}>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#E7EBDA] text-[#132A1D]">
                <stat.icon className="size-5" />
              </span>
              <span className="text-right text-xs font-medium text-[#68756B]">
                {stat.note}
              </span>
            </div>
            <p className="mt-6 text-3xl font-semibold text-[#132A1D]">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-[#68756B]">{stat.label}</p>
          </article>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        <section className={`${cardClass} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[#D4DAC8] px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold text-[#132A1D]">Recent activity</h3>
              <p className="mt-1 text-xs text-[#68756B]">
                Latest updates across your account
              </p>
            </div>
            <Link
              href="/farms"
              className="rounded-full px-3 py-2 text-xs font-semibold text-[#1F3527] hover:bg-[#E7EBDA]"
            >
              View farms
            </Link>
          </div>
          {activities.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <p className="text-sm font-medium text-[#1F3527]">
                Your activity will appear here
              </p>
              <p className="mt-1 text-xs text-[#68756B]">
                Add a farm or try one of the tools to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#D4DAC8]">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F3527]">
                      {activity.text}
                    </p>
                    <p className="mt-1 text-xs text-[#68756B]">
                      {formatDate(activity.timestamp)}
                    </p>
                  </div>
                  <StatusLabel status={activity.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="mb-3 font-semibold text-[#132A1D]">Quick actions</h3>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <QuickAction
              href="/crop-recommendation"
              title="Get a crop recommendation"
              copy="Match your soil and climate data with suitable crops."
              icon={<Sprout className="size-5" />}
              dark
            />
            <QuickAction
              href="/disease-detection"
              title="Check plant health"
              copy="Review a crop image for signs of disease."
              icon={<Microscope className="size-5" />}
            />
            <QuickAction
              href="/farms"
              title="Manage your farms"
              copy={
                fullName
                  ? `Keep ${fullName}’s farm details up to date.`
                  : 'Add and update your farm locations and areas.'
              }
              icon={<Tractor className="size-5" />}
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
  dark = false,
}: {
  href: string;
  title: string;
  copy: string;
  icon: ReactNode;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-[1.5rem] p-5 shadow-sm transition-transform hover:-translate-y-0.5 ${dark ? 'bg-[#132A1D] text-[#FDFDF8]' : `${cardClass} text-[#132A1D]`}`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`flex size-11 items-center justify-center rounded-2xl ${dark ? 'bg-[#FDFDF8]/10' : 'bg-[#E7EBDA]'}`}
        >
          {icon}
        </span>
        <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
      <h4 className="mt-6 font-semibold">{title}</h4>
      <p
        className={`mt-2 text-sm leading-relaxed ${dark ? 'text-[#FDFDF8]/65' : 'text-[#68756B]'}`}
      >
        {copy}
      </p>
    </Link>
  );
}
