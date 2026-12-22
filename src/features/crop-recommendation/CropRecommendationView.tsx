'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FlaskConical, Leaf, LoaderCircle, Sprout, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/shared/api/api-error';
import { useCurrentProfile } from '@/features/profile/queries';
import { AppShell } from '@/features/shared/AppShell';
import { PageIntro, cardClass, inputClass } from '@/features/shared/shared';
import {
  useCreateCropRecommendation,
  useDeleteCropRecommendation,
  useMyRecommendations,
} from './queries';
import {
  cropRecommendationFormSchema,
  type CropRecommendationFormInput,
  type CropRecommendationFormValues,
} from './schemas';
import type { CropRecommendation, CropRecommendationStatus } from './types';

const fields = [
  {
    name: 'location',
    label: 'Field location',
    type: 'text',
    placeholder: 'District or village',
  },
  {
    name: 'fieldArea',
    label: 'Field area',
    type: 'number',
    min: '0.01',
    step: 'any',
  },
  {
    name: 'soilType',
    label: 'Soil type',
    type: 'text',
    placeholder: 'Loam, clay, sandy…',
  },
  {
    name: 'soilPh',
    label: 'Soil pH',
    type: 'number',
    unit: '0–14',
    min: '0',
    max: '14',
    step: 'any',
  },
  {
    name: 'nitrogen',
    label: 'Nitrogen (N)',
    type: 'number',
    unit: 'kg/ha',
    min: '0',
    step: 'any',
  },
  {
    name: 'phosphorus',
    label: 'Phosphorus (P)',
    type: 'number',
    unit: 'kg/ha',
    min: '0',
    step: 'any',
  },
  {
    name: 'potassium',
    label: 'Potassium (K)',
    type: 'number',
    unit: 'kg/ha',
    min: '0',
    step: 'any',
  },
  {
    name: 'averageTemperature',
    label: 'Average temperature',
    type: 'number',
    unit: '°C',
    step: 'any',
  },
  {
    name: 'annualRainfall',
    label: 'Annual rainfall',
    type: 'number',
    unit: 'mm',
    min: '0',
    step: 'any',
  },
] as const;

const statusClasses: Record<CropRecommendationStatus, string> = {
  pending: 'bg-[#FFF1D6] text-[#8A5A16]',
  processing: 'bg-[#FFF1D6] text-[#8A5A16]',
  completed: 'bg-[#E2F2E8] text-[#21633A]',
  failed: 'bg-[#FDECEA] text-[#B42318]',
};

function StatusPill({ status }: { status: CropRecommendationStatus }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClasses[status]}`}
    >
      {status}
    </span>
  );
}

function errorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Something went wrong. Please try again.';
}

function formatDate(value: string) {
  return new Date(value).toISOString().slice(0, 10);
}

function RecommendationResult({
  recommendation,
}: {
  recommendation: CropRecommendation;
}) {
  const result = recommendation.recommendationResult;

  return (
    <aside className="relative overflow-hidden rounded-[1.5rem] bg-[#132A1D] p-6 text-[#FDFDF8] shadow-sm sm:p-7">
      <div className="absolute right-[-2rem] top-[-2rem] text-[#FDFDF8]/5">
        <Leaf className="size-40" />
      </div>
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FDFDF8]/10">
            {recommendation.processingStatus === 'pending' ||
            recommendation.processingStatus === 'processing' ? (
              <LoaderCircle className="size-6 animate-spin" />
            ) : (
              <Sprout className="size-6" />
            )}
          </span>
          <StatusPill status={recommendation.processingStatus} />
        </div>
        {recommendation.processingStatus === 'completed' && result ? (
          <>
            <div className="mt-8 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-[#FDFDF8]/50">
                  Recommended crop
                </p>
                <h3 className="mt-2 text-3xl font-semibold">
                  {result.recommendedCrops[0] ?? 'Recommendation ready'}
                </h3>
              </div>
              {result.confidence !== null && (
                <span className="shrink-0 rounded-full bg-[#E2F2E8] px-3 py-1 text-xs font-semibold text-[#21633A]">
                  {Math.round(result.confidence * 100)}% confidence
                </span>
              )}
            </div>
            {result.recommendedCrops.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {result.recommendedCrops.slice(1).map((crop) => (
                  <span
                    key={crop}
                    className="rounded-full bg-[#FDFDF8]/10 px-3 py-1 text-xs"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-4 text-sm leading-7 text-[#FDFDF8]/75">
              {result.explanation}
            </p>
          </>
        ) : recommendation.processingStatus === 'failed' ? (
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase text-[#FDFDF8]/50">
              Analysis failed
            </p>
            <h3 className="mt-2 text-2xl font-semibold">
              We couldn’t create this recommendation
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#FDFDF8]/70">
              Try again with the same field details or review the values you
              entered.
            </p>
          </div>
        ) : (
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase text-[#FDFDF8]/50">
              Recommendation status
            </p>
            <h3 className="mt-2 text-2xl font-semibold">
              Analyzing your field
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#FDFDF8]/70">
              Your request is queued. This panel will update when the result is
              ready.
            </p>
          </div>
        )}
        <div className="mt-6 border-t border-[#FDFDF8]/12 pt-4 text-xs text-[#FDFDF8]/55">
          Requested {formatDate(recommendation.requestedAt)} ·{' '}
          {recommendation.inputParameters.location}
        </div>
      </div>
    </aside>
  );
}

export function CropRecommendationView() {
  const profileQuery = useCurrentProfile();
  const recommendationsQuery = useMyRecommendations();
  const createRecommendation = useCreateCropRecommendation();
  const deleteRecommendation = useDeleteCropRecommendation();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const form = useForm<
    CropRecommendationFormInput,
    unknown,
    CropRecommendationFormValues
  >({
    resolver: zodResolver(cropRecommendationFormSchema),
    defaultValues: {
      location: '',
      fieldArea: 1,
      soilType: '',
      soilPh: 6.5,
      nitrogen: 0,
      phosphorus: 0,
      potassium: 0,
      averageTemperature: 25,
      annualRainfall: 100,
    },
  });
  const recommendations = useMemo(
    () =>
      [...(recommendationsQuery.data ?? [])].sort(
        (a, b) =>
          new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
      ),
    [recommendationsQuery.data]
  );
  const latestRecommendation = recommendations[0];

  async function submit(values: CropRecommendationFormValues) {
    if (!profileQuery.data?._id) return;
    try {
      await createRecommendation.mutateAsync({
        profileId: profileQuery.data._id,
        inputParameters: values,
      });
    } catch {
      return;
    }
  }

  async function deleteRecommendationById(id: string) {
    try {
      await deleteRecommendation.mutateAsync(id);
      setConfirmDeleteId(null);
    } catch {
      return;
    }
  }

  return (
    <AppShell title="Crop Recommendation">
      <div className="mx-auto max-w-[1440px]">
        <PageIntro
          title="AI crop recommendation"
          description="Enter the latest soil and climate readings for a field to get an AI-powered crop suggestion."
        />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
          <form
            onSubmit={form.handleSubmit(submit)}
            className={`${cardClass} p-5 sm:p-7`}
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#E7EBDA] text-[#132A1D]">
                <FlaskConical className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-[#132A1D]">
                  Soil & climate data
                </h3>
                <p className="mt-1 text-xs text-[#68756B]">
                  All measurements are required for a useful match.
                </p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((field) => {
                const error = form.formState.errors[field.name]?.message;
                return (
                  <label
                    key={field.name}
                    className={
                      field.name === 'annualRainfall' ? 'sm:col-span-2' : ''
                    }
                  >
                    <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                      {field.label}
                    </span>
                    <span className="relative block">
                      <Input
                        {...form.register(field.name)}
                        type={field.type}
                        placeholder={
                          'placeholder' in field ? field.placeholder : undefined
                        }
                        min={'min' in field ? field.min : undefined}
                        max={'max' in field ? field.max : undefined}
                        step={'step' in field ? field.step : undefined}
                        aria-invalid={Boolean(error)}
                        className={`${inputClass} ${'unit' in field ? 'pr-20' : ''}`}
                      />
                      {'unit' in field && (
                        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-[#68756B]">
                          {field.unit}
                        </span>
                      )}
                    </span>
                    {error && (
                      <span
                        role="alert"
                        className="mt-1 block text-xs text-[#B42318]"
                      >
                        {error}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            {profileQuery.isError && !profileQuery.data && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                Unable to load your profile. Try refreshing the page.
              </p>
            )}
            {profileQuery.isError && profileQuery.data && (
              <p role="status" className="mt-4 text-sm text-[#8A5A16]">
                Couldn’t refresh your profile. Using the last saved profile.
              </p>
            )}
            {!profileQuery.isError &&
              !profileQuery.isPending &&
              !profileQuery.data && (
                <p role="alert" className="mt-4 text-sm text-[#B42318]">
                  A profile is required.{' '}
                  <Link href="/profile" className="font-semibold underline">
                    Open your profile
                  </Link>
                  .
                </p>
              )}
            {createRecommendation.isError && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                {errorMessage(createRecommendation.error)}
              </p>
            )}
            <div className="mt-7 flex justify-end">
              <Button
                type="submit"
                disabled={
                  createRecommendation.isPending ||
                  profileQuery.isPending ||
                  !profileQuery.data?._id
                }
                className="h-12 rounded-full bg-[#132A1D] px-6 font-semibold text-[#FDFDF8] hover:bg-[#1F3527]"
              >
                {createRecommendation.isPending
                  ? 'Submitting…'
                  : 'Get recommendation'}{' '}
                <Sprout className="size-4" />
              </Button>
            </div>
          </form>

          {latestRecommendation ? (
            <RecommendationResult recommendation={latestRecommendation} />
          ) : recommendationsQuery.isPending ? (
            <div
              className="min-h-80 animate-pulse rounded-[1.5rem] bg-[#132A1D]/10"
              role="status"
              aria-label="Loading recommendation history"
            />
          ) : recommendationsQuery.isError && !recommendationsQuery.data ? (
            <div
              className={`${cardClass} flex min-h-80 flex-col justify-center p-6`}
            >
              <p role="alert" className="text-sm text-[#B42318]">
                {errorMessage(recommendationsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4 w-fit rounded-full"
                onClick={() => void recommendationsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-[1.5rem] bg-[#132A1D] p-6 text-center text-[#FDFDF8]">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FDFDF8]/10">
                <Sprout className="size-6" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">
                Your result will appear here
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#FDFDF8]/65">
                Enter your field conditions and request a recommendation to get
                started.
              </p>
            </div>
          )}
        </div>

        <section className={`${cardClass} mt-6 overflow-hidden`}>
          <div className="border-b border-[#D4DAC8] px-5 py-5 sm:px-7">
            <h3 className="font-semibold text-[#132A1D]">
              Recommendation history
            </h3>
            <p className="mt-1 text-xs text-[#68756B]">
              Your latest crop matches and processing states.
            </p>
          </div>
          {recommendationsQuery.isPending ? (
            <div
              className="space-y-3 p-5"
              role="status"
              aria-label="Loading recommendation history"
            >
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-12 animate-pulse rounded-xl bg-[#F2F4EA]"
                />
              ))}
            </div>
          ) : recommendationsQuery.isError && !recommendationsQuery.data ? (
            <div className="p-5">
              <p role="alert" className="text-sm text-[#B42318]">
                {errorMessage(recommendationsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3 rounded-full"
                onClick={() => void recommendationsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : recommendations.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-[#68756B]">
              No recommendations yet. Your first request will show here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#F2F4EA] text-xs uppercase text-[#68756B]">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Field</th>
                    <th className="px-5 py-3 font-semibold">Suggested crop</th>
                    <th className="px-5 py-3 font-semibold">Confidence</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4DAC8]">
                  {recommendations.map((item) => (
                    <tr key={item._id}>
                      <td className="px-6 py-4 text-[#68756B]">
                        {formatDate(item.requestedAt)}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#1F3527]">
                        {item.inputParameters.location}
                      </td>
                      <td className="px-5 py-4 text-[#1F3527]">
                        {item.recommendationResult?.recommendedCrops.join(
                          ', '
                        ) || '—'}
                      </td>
                      <td className="px-5 py-4 text-[#68756B]">
                        {item.recommendationResult?.confidence === null ||
                        item.recommendationResult?.confidence === undefined
                          ? '—'
                          : `${Math.round(item.recommendationResult.confidence * 100)}%`}
                      </td>
                      <td className="px-5 py-4">
                        <StatusPill status={item.processingStatus} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        {confirmDeleteId === item._id ? (
                          <span className="inline-flex items-center gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              className="h-8 rounded-full px-2 text-xs"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              disabled={deleteRecommendation.isPending}
                              className="h-8 rounded-full px-2 text-xs"
                              onClick={() =>
                                void deleteRecommendationById(item._id)
                              }
                            >
                              {deleteRecommendation.isPending
                                ? 'Deleting…'
                                : 'Confirm'}
                            </Button>
                          </span>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete recommendation for ${item.inputParameters.location}`}
                            className="rounded-full text-[#68756B] hover:bg-[#FDECEA] hover:text-[#B42318]"
                            onClick={() => {
                              deleteRecommendation.reset();
                              setConfirmDeleteId(item._id);
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {deleteRecommendation.isError && (
                <p role="alert" className="px-6 pb-4 text-sm text-[#B42318]">
                  {errorMessage(deleteRecommendation.error)}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
