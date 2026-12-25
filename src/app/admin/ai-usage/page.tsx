'use client';

import { Bot, Check, Clock3, Coins, X } from 'lucide-react';
import {
  AdminPageIntro,
  AdminQueryState,
} from '@/features/admin/AdminComponents';
import { useAdminAIUsageStatistics } from '@/features/admin/queries';

const number = new Intl.NumberFormat();

export default function AdminAIUsagePage() {
  const usage = useAdminAIUsageStatistics();
  return (
    <>
      <AdminPageIntro
        title="AI usage"
        description="Aggregate request volume, outcomes, tokens, and latency reported by the AI usage service."
      />
      <AdminQueryState
        pending={usage.isPending}
        error={usage.isError && !usage.data}
        onRetry={() => void usage.refetch()}
      >
        {usage.data && (
          <div className="space-y-6">
            {usage.isError && (
              <p
                role="status"
                className="rounded-row border border-agri-pending-text/20 bg-agri-pending-bg px-4 py-3 text-sm text-agri-pending-text"
              >
                Couldn’t refresh AI usage. Showing the last saved data.
              </p>
            )}
            <section
              aria-label="AI request statistics"
              className="grid gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4"
            >
              <Metric
                label="Total requests"
                value={usage.data.totalRequests}
                icon={Bot}
              />
              <Metric
                label="Successful requests"
                value={usage.data.successfulRequests}
                icon={Check}
              />
              <Metric
                label="Failed requests"
                value={usage.data.failedRequests}
                icon={X}
              />
              <Metric
                label="Total tokens"
                value={usage.data.totalTokens}
                icon={Coins}
              />
            </section>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
              <section className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Requests by service</h2>
                <p className="mt-1 text-sm text-agri-text-muted">
                  Lifetime request counts by operation type.
                </p>
                <dl className="mt-5 divide-y divide-agri-border border-y border-agri-border">
                  <Operation
                    label="Assistant conversations"
                    value={usage.data.byOperation.chat}
                    total={usage.data.totalRequests}
                  />
                  <Operation
                    label="Crop recommendations"
                    value={usage.data.byOperation.cropRecommendation}
                    total={usage.data.totalRequests}
                  />
                  <Operation
                    label="Disease detection"
                    value={usage.data.byOperation.diseaseDetection}
                    total={usage.data.totalRequests}
                  />
                </dl>
              </section>
              <section className="rounded-panel border border-agri-border bg-agri-surface p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Clock3
                    className="size-5 text-agri-focus"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-semibold">Average latency</h2>
                </div>
                <p className="mt-5 text-4xl font-semibold tabular-nums tracking-tight">
                  {number.format(usage.data.averageLatencyMs)}
                  <span className="ml-2 text-base font-medium text-agri-text-muted">
                    ms
                  </span>
                </p>
                <p className="mt-2 text-sm leading-6 text-agri-text-muted">
                  Average duration recorded per AI request. The API does not
                  currently provide a time range or latency trend.
                </p>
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
  icon: typeof Bot;
}) {
  return (
    <article className="flex min-h-32 flex-col justify-between gap-5 rounded-panel border border-agri-border bg-agri-surface p-4 sm:p-5">
      <div className="flex items-center gap-2.5 text-agri-text-muted">
        <Icon className="size-4 text-agri-focus" aria-hidden="true" />
        <h2 className="text-label font-medium leading-5">{label}</h2>
      </div>
      <p className="text-3xl font-semibold tabular-nums tracking-tight">
        {number.format(value)}
      </p>
    </article>
  );
}

function Operation({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="py-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <dt className="font-medium">{label}</dt>
        <dd className="shrink-0 font-semibold tabular-nums">
          {number.format(value)}{' '}
          <span className="font-normal text-agri-text-muted">
            ({percentage}%)
          </span>
        </dd>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-pill bg-agri-field"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-pill bg-agri-focus"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
