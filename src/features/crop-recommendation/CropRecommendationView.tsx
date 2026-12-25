'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Sprout, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ApiError } from '@/shared/api/api-error';
import { useCurrentProfile } from '@/features/profile/queries';
import { AppShell } from '@/features/shared/AppShell';
import { PageIntro } from '@/features/shared/shared';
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

const fieldGroups = [
  {
    title: 'Field details',
    description:
      'Identify the area you want to assess and keep measurements consistent.',
    fields: [
      {
        name: 'location',
        label: 'Field location',
        type: 'text',
        placeholder: 'District or village',
        autoComplete: 'address-level2',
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
    ],
  },
  {
    title: 'Soil nutrients',
    description: 'Enter the latest available nutrient readings.',
    fields: [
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
    ],
  },
  {
    title: 'Soil properties',
    description: 'Use a measured soil pH value when available.',
    fields: [
      {
        name: 'soilPh',
        label: 'Soil pH',
        type: 'number',
        unit: '0–14',
        min: '0',
        max: '14',
        step: 'any',
      },
    ],
  },
  {
    title: 'Environmental conditions',
    description: 'Provide the field’s average temperature and annual rainfall.',
    fields: [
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
    ],
  },
] as const;

const statusClasses: Record<CropRecommendationStatus, string> = {
  pending: 'bg-agri-pending-bg text-agri-pending-text',
  processing: 'bg-agri-pending-bg text-agri-pending-text',
  completed: 'bg-agri-success-bg text-agri-success-text',
  failed: 'bg-agri-error-bg text-agri-error-text',
};

const panelClass = 'rounded-panel border border-agri-border bg-agri-surface';
const recommendationInputClass =
  'ui-focus h-12 w-full rounded-control border border-agri-border bg-agri-surface px-4 text-sm text-agri-text outline-none placeholder:text-agri-text-muted/70 focus:border-agri-focus focus:ring-4 focus:ring-agri-focus/10';

function StatusPill({ status }: { status: CropRecommendationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 text-xs font-semibold capitalize ${statusClasses[status]}`}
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
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(date);
}

function RecommendationResult({
  recommendation,
  onNewAssessment,
  idPrefix = 'main',
}: {
  recommendation: CropRecommendation;
  onNewAssessment?: () => void;
  idPrefix?: string;
}) {
  const result = recommendation.recommendationResult;
  const primaryCrop = result?.recommendedCrops[0];
  const resultTitleId = `recommendation-result-title-${idPrefix}-${recommendation._id}`;

  return (
    <aside
      aria-labelledby={resultTitleId}
      className="rounded-panel border border-agri-forest bg-agri-forest p-6 text-agri-surface sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-agri-surface/20 pb-5">
        <div className="flex items-center gap-2 text-sm font-medium text-agri-surface/75">
          <Sprout aria-hidden="true" className="size-5" />
          Crop assessment
        </div>
        <div className="flex items-center gap-2">
          {onNewAssessment && (
            <Button
              type="button"
              variant="ghost"
              onClick={onNewAssessment}
              className="ui-focus min-h-9 rounded-control px-3 text-xs text-agri-surface hover:bg-agri-surface/10 hover:text-agri-surface"
            >
              New assessment
            </Button>
          )}
          <StatusPill status={recommendation.processingStatus} />
        </div>
      </div>

      {recommendation.processingStatus === 'completed' && result ? (
        <div className="pt-6">
          <p className="text-xs font-semibold text-agri-surface/70">
            Recommended crop
          </p>
          <h2
            id={resultTitleId}
            className="mt-2 text-3xl font-semibold leading-9 tracking-tight"
          >
            {primaryCrop ?? 'Recommendation ready'}
          </h2>
          {result.recommendedCrops.length > 1 && (
            <div className="mt-5 border-t border-agri-surface/20 pt-4">
              <p className="text-xs font-medium text-agri-surface/70">
                Other recommended crops
              </p>
              <p className="mt-2 text-sm leading-6 text-agri-surface">
                {result.recommendedCrops.slice(1).join(' · ')}
              </p>
            </div>
          )}
          {result.confidence !== null && (
            <p className="mt-5 inline-flex items-baseline gap-2 border-t border-agri-surface/20 pt-4 tabular-nums">
              <span className="text-2xl font-semibold">
                {Math.round(result.confidence * 100)}%
              </span>
              <span className="text-xs text-agri-surface/70">confidence</span>
            </p>
          )}
          <p className="mt-5 max-w-prose text-sm leading-6 text-agri-surface/85">
            {result.explanation}
          </p>
        </div>
      ) : recommendation.processingStatus === 'failed' ? (
        <div className="pt-6">
          <h2 id={resultTitleId} className="text-lg font-semibold leading-6">
            Recommendation could not be created
          </h2>
          <p className="mt-3 text-sm leading-6 text-agri-surface/75">
            Review the field details and submit another request when ready.
          </p>
        </div>
      ) : (
        <div className="pt-6" role="status" aria-live="polite">
          <h2 id={resultTitleId} className="text-lg font-semibold leading-6">
            {recommendation.processingStatus === 'pending'
              ? 'Request queued'
              : 'Assessment in progress'}
          </h2>
          <p className="mt-3 flex items-center gap-2 text-sm leading-6 text-agri-surface/75">
            <LoaderCircle
              aria-hidden="true"
              className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
            />
            This result will update when processing is complete.
          </p>
        </div>
      )}

      <p className="mt-6 border-t border-agri-surface/20 pt-4 text-xs leading-5 text-agri-surface/70">
        Requested {formatDate(recommendation.requestedAt)}
        <span aria-hidden="true"> · </span>
        <span>{recommendation.inputParameters.location}</span>
      </p>
    </aside>
  );
}

export function CropRecommendationView() {
  const profileQuery = useCurrentProfile();
  const recommendationsQuery = useMyRecommendations();
  const createRecommendation = useCreateCropRecommendation();
  const deleteRecommendation = useDeleteCropRecommendation();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [displayedRecommendationId, setDisplayedRecommendationId] = useState<
    string | null
  >(null);
  const [detailRecommendationId, setDetailRecommendationId] = useState<
    string | null
  >(null);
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
  const displayedRecommendation = displayedRecommendationId
    ? recommendations.find(
        (recommendation) => recommendation._id === displayedRecommendationId
      )
    : undefined;
  const detailRecommendation = detailRecommendationId
    ? recommendations.find(
        (recommendation) => recommendation._id === detailRecommendationId
      )
    : undefined;

  async function submit(values: CropRecommendationFormValues) {
    if (!profileQuery.data?._id) return;
    try {
      const recommendation = await createRecommendation.mutateAsync({
        profileId: profileQuery.data._id,
        inputParameters: values,
      });
      setDisplayedRecommendationId(recommendation._id);
    } catch {
      return;
    }
  }

  async function deleteRecommendationById(id: string) {
    try {
      await deleteRecommendation.mutateAsync(id);
      if (displayedRecommendationId === id) {
        setDisplayedRecommendationId(null);
      }
      if (detailRecommendationId === id) {
        setDetailRecommendationId(null);
      }
      setConfirmDeleteId(null);
    } catch {
      return;
    }
  }

  return (
    <AppShell title="Crop Recommendation">
      <div className="mx-auto max-w-[1440px]">
        <PageIntro title="Crop recommendation" />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.88fr)]">
          <form
            onSubmit={form.handleSubmit(submit)}
            className={`${panelClass} p-4 sm:p-6 lg:p-8`}
            noValidate
          >
            <div className="mb-6 border-b border-agri-border pb-5">
              <h2 className="text-lg font-semibold leading-6 text-agri-text">
                Field conditions
              </h2>
              <p className="mt-2 text-sm leading-5 text-agri-text-muted">
                Use the latest readings available for this field.
              </p>
            </div>

            <div className="space-y-8">
              {fieldGroups.map((group, groupIndex) => (
                <fieldset key={group.title} className="min-w-0">
                  <legend className="text-sm font-semibold leading-5 text-agri-text">
                    {group.title}
                  </legend>
                  <p className="mt-1 text-xs leading-4 text-agri-text-muted">
                    {group.description}
                  </p>
                  <div className="mt-4 grid gap-x-4 gap-y-5 sm:grid-cols-2">
                    {group.fields.map((field) => {
                      const error = form.formState.errors[field.name]?.message;
                      const inputId = `crop-${field.name}`;
                      const errorId = `${inputId}-error`;
                      const unitId = `${inputId}-unit`;
                      const descriptions = [
                        error ? errorId : undefined,
                        'unit' in field ? unitId : undefined,
                      ].filter(Boolean);
                      return (
                        <div
                          key={field.name}
                          className={
                            groupIndex === 0 && field.name === 'location'
                              ? 'sm:col-span-2'
                              : ''
                          }
                        >
                          <label
                            htmlFor={inputId}
                            className="mb-2 block text-label font-medium text-agri-text"
                          >
                            {field.label}
                          </label>
                          <div className="relative">
                            <Input
                              id={inputId}
                              {...form.register(field.name)}
                              type={field.type}
                              autoComplete={
                                'autoComplete' in field
                                  ? field.autoComplete
                                  : undefined
                              }
                              placeholder={
                                'placeholder' in field
                                  ? field.placeholder
                                  : undefined
                              }
                              min={'min' in field ? field.min : undefined}
                              max={'max' in field ? field.max : undefined}
                              step={'step' in field ? field.step : undefined}
                              aria-invalid={Boolean(error)}
                              aria-describedby={
                                descriptions.length
                                  ? descriptions.join(' ')
                                  : undefined
                              }
                              className={`${recommendationInputClass} ${'unit' in field ? 'pr-20' : ''}`}
                            />
                            {'unit' in field && (
                              <span
                                id={unitId}
                                className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs text-agri-text-muted"
                              >
                                {field.unit}
                              </span>
                            )}
                          </div>
                          {error && (
                            <p
                              id={errorId}
                              role="alert"
                              className="mt-2 text-xs leading-4 text-agri-error-text"
                            >
                              {error}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            {profileQuery.isError && !profileQuery.data && (
              <p role="alert" className="mt-5 text-sm text-agri-error-text">
                Unable to load your profile. Try refreshing the page.
              </p>
            )}
            {profileQuery.isError && profileQuery.data && (
              <p role="status" className="mt-5 text-sm text-agri-pending-text">
                Couldn’t refresh your profile. Using the last saved profile.
              </p>
            )}
            {!profileQuery.isError &&
              !profileQuery.isPending &&
              !profileQuery.data && (
                <p role="alert" className="mt-5 text-sm text-agri-error-text">
                  A profile is required.{' '}
                  <Link
                    href="/profile"
                    className="ui-focus rounded-control font-semibold underline underline-offset-2"
                  >
                    Open your profile
                  </Link>
                  .
                </p>
              )}
            {createRecommendation.isError && (
              <p role="alert" className="mt-5 text-sm text-agri-error-text">
                {errorMessage(createRecommendation.error)}
              </p>
            )}
            <div className="mt-8 flex justify-end border-t border-agri-border pt-5">
              <Button
                type="submit"
                disabled={
                  createRecommendation.isPending ||
                  profileQuery.isPending ||
                  !profileQuery.data?._id
                }
                className="ui-focus ui-press min-h-11 rounded-control bg-agri-forest px-5 font-semibold text-agri-surface hover:bg-agri-forest-hover cursor-pointer disabled:cursor-not-allowed disabled:bg-agri-forest/50 disabled:text-agri-surface/50"
              >
                {createRecommendation.isPending
                  ? 'Submitting…'
                  : 'Get recommendation'}
                <Sprout aria-hidden="true" className="ml-2 size-4" />
              </Button>
            </div>
          </form>

          <div className="min-w-0">
            {displayedRecommendation ? (
              <RecommendationResult
                recommendation={displayedRecommendation}
                onNewAssessment={() => {
                  setDisplayedRecommendationId(null);
                  form.reset();
                }}
              />
            ) : recommendationsQuery.isPending ? (
              <div
                className="agri-skeleton min-h-72 rounded-panel border border-agri-border"
                role="status"
                aria-label="Loading latest recommendation"
              />
            ) : recommendationsQuery.isError && !recommendationsQuery.data ? (
              <div
                className={`${panelClass} flex min-h-72 flex-col justify-center p-6`}
              >
                <p role="alert" className="text-sm text-agri-error-text">
                  {errorMessage(recommendationsQuery.error)}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="ui-focus mt-4 min-h-10 w-fit rounded-control border-agri-border"
                  onClick={() => void recommendationsQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            ) : (
              <div
                className={`${panelClass} flex min-h-72 flex-col justify-center border-agri-focus p-6 sm:p-8`}
              >
                <Image
                  src="/icons/crop.png"
                  alt=""
                  width={512}
                  height={512}
                  className="mb-4 size-24 object-contain"
                />
                <p className="text-xs font-semibold text-agri-text-muted">
                  Your next field decision
                </p>
                <h2 className="mt-3 text-lg font-semibold leading-6 text-agri-text">
                  Your assessment will appear here
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-agri-text-muted">
                  Enter the field conditions to request a crop recommendation.
                </p>
              </div>
            )}
            {recommendationsQuery.isError && recommendationsQuery.data && (
              <p
                role="status"
                className="mt-3 rounded-row border border-agri-pending-text/30 bg-agri-pending-bg px-4 py-3 text-xs leading-5 text-agri-pending-text"
              >
                Couldn’t refresh recommendation history. Showing saved results.
              </p>
            )}
          </div>
        </div>

        <section
          aria-labelledby="recommendation-history-title"
          className={`${panelClass} mt-6 overflow-hidden`}
        >
          <div className="border-b border-agri-border px-4 py-5 sm:px-6">
            <h2
              id="recommendation-history-title"
              className="text-lg font-semibold leading-6 text-agri-text"
            >
              Recommendation history
            </h2>
            <p className="mt-1 text-xs leading-4 text-agri-text-muted">
              Previous assessments and their processing results.
            </p>
          </div>
          {recommendationsQuery.isPending ? (
            <div
              className="space-y-3 p-4 sm:p-6"
              role="status"
              aria-label="Loading recommendation history"
            >
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="agri-skeleton h-16 rounded-row border border-agri-border"
                />
              ))}
            </div>
          ) : recommendationsQuery.isError && !recommendationsQuery.data ? (
            <div className="p-4 sm:p-6">
              <p role="alert" className="text-sm text-agri-error-text">
                {errorMessage(recommendationsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="ui-focus mt-3 min-h-10 rounded-control border-agri-border"
                onClick={() => void recommendationsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : recommendations.length === 0 ? (
            <p className="px-4 py-8 text-sm leading-5 text-agri-text-muted sm:px-6">
              No recommendations yet. Your first assessment will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-agri-border">
              {recommendations.map((item) => {
                const crops = item.recommendationResult?.recommendedCrops ?? [];
                const confidence = item.recommendationResult?.confidence;
                const isConfirming = confirmDeleteId === item._id;
                const isSelected = detailRecommendationId === item._id;
                return (
                  <li
                    key={item._id}
                    className={`grid gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_auto_auto] lg:items-center ${isSelected ? 'bg-agri-field/50' : ''}`}
                  >
                    <button
                      type="button"
                      aria-label={`View recommendation details for ${item.inputParameters.location}, ${formatDate(item.requestedAt)}`}
                      onClick={() => setDetailRecommendationId(item._id)}
                      className="ui-focus grid min-w-0 cursor-pointer gap-4 rounded-control text-left sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:col-span-3 lg:grid-cols-subgrid"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-5 text-agri-text">
                          {item.inputParameters.location}
                        </span>
                        <span className="mt-1 block text-xs leading-4 text-agri-text-muted">
                          {formatDate(item.requestedAt)}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium leading-4 text-agri-text-muted">
                          Suggested crop
                        </span>
                        <span className="mt-1 block break-words text-sm leading-5 text-agri-text">
                          {crops.length
                            ? crops.join(', ')
                            : 'Not available yet'}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-3 md:block lg:flex lg:items-center lg:justify-start">
                        <span className="text-xs text-agri-text-muted lg:sr-only">
                          Confidence
                        </span>
                        <span className="text-sm tabular-nums text-agri-text">
                          {confidence === null || confidence === undefined
                            ? '—'
                            : `${Math.round(confidence * 100)}%`}
                        </span>
                      </span>
                    </button>
                    <div className="flex items-center justify-between gap-3 lg:justify-end">
                      <StatusPill status={item.processingStatus} />
                      {isConfirming ? (
                        <div
                          role="group"
                          aria-label={`Confirm deletion of recommendation for ${item.inputParameters.location}`}
                          className="flex items-center gap-2"
                        >
                          <Button
                            type="button"
                            variant="ghost"
                            className="ui-focus min-h-9 rounded-control px-3 text-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            disabled={deleteRecommendation.isPending}
                            className="ui-focus min-h-9 rounded-control px-3 text-sm"
                            onClick={() =>
                              void deleteRecommendationById(item._id)
                            }
                          >
                            {deleteRecommendation.isPending
                              ? 'Deleting…'
                              : 'Delete'}
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete recommendation for ${item.inputParameters.location}`}
                          className="ui-focus size-10 rounded-control text-agri-text-muted hover:bg-agri-error-bg hover:text-agri-error-text"
                          onClick={() => {
                            deleteRecommendation.reset();
                            setConfirmDeleteId(item._id);
                          }}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {deleteRecommendation.isError && (
            <p
              role="alert"
              className="px-4 pb-4 text-sm text-agri-error-text sm:px-6"
            >
              {errorMessage(deleteRecommendation.error)}
            </p>
          )}
        </section>
        <Sheet
          open={detailRecommendation !== undefined}
          onOpenChange={(open) => {
            if (!open) setDetailRecommendationId(null);
          }}
        >
          <SheetContent className="w-[min(92vw,42rem)] overflow-y-auto border-agri-border bg-agri-canvas p-4 sm:max-w-2xl sm:p-6">
            {detailRecommendation && (
              <>
                <SheetHeader className="px-0 pt-0">
                  <SheetTitle className="pr-8 text-agri-text">
                    Recommendation details
                  </SheetTitle>
                  <SheetDescription className="text-agri-text-muted">
                    {detailRecommendation.inputParameters.location} ·{' '}
                    {formatDate(detailRecommendation.requestedAt)}
                  </SheetDescription>
                </SheetHeader>
                <RecommendationResult
                  recommendation={detailRecommendation}
                  idPrefix="drawer"
                />
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </AppShell>
  );
}
