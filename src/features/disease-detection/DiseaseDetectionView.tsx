'use client';

import {
  ImageUp,
  LoaderCircle,
  Microscope,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/shared/api/api-error';
import { useCurrentProfile } from '@/features/profile/queries';
import { AppShell } from '@/features/shared/AppShell';
import { PageIntro, cardClass } from '@/features/shared/shared';
import {
  useCreateDiseaseReport,
  useDeleteDiseaseReport,
  useMyDiseaseReports,
} from './queries';
import type { DiseaseDetectionStatus, DiseaseReport } from './types';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const statusClasses: Record<DiseaseDetectionStatus, string> = {
  pending: 'bg-[#FFF1D6] text-[#8A5A16]',
  processing: 'bg-[#FFF1D6] text-[#8A5A16]',
  completed: 'bg-[#E2F2E8] text-[#21633A]',
  failed: 'bg-[#FDECEA] text-[#B42318]',
};

function StatusPill({ status }: { status: DiseaseDetectionStatus }) {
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

function validateImage(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Choose a JPEG, PNG, or WebP image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'The image must be 5 MiB or smaller.';
  }
  return null;
}

function DiagnosisPanel({ report }: { report: DiseaseReport }) {
  const diagnosis = report.diagnosisResult;
  return (
    <aside className={`${cardClass} overflow-hidden`}>
      <div
        role="img"
        aria-label="Uploaded crop image"
        className="h-48 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${report.image.url}")` }}
      />
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-[#68756B]">
              Diagnosis
            </p>
            <h3 className="mt-1 text-2xl font-semibold text-[#132A1D]">
              {report.processingStatus === 'completed' && diagnosis
                ? diagnosis.disease
                : report.processingStatus === 'failed'
                  ? 'Analysis failed'
                  : 'Analysis in progress'}
            </h3>
          </div>
          <StatusPill status={report.processingStatus} />
        </div>

        {report.processingStatus === 'completed' && diagnosis ? (
          <>
            {diagnosis.confidence !== null && (
              <p className="mt-4 text-sm font-semibold text-[#21633A]">
                {Math.round(diagnosis.confidence * 100)}% confidence
              </p>
            )}
            <p className="mt-3 text-sm leading-6 text-[#68756B]">
              {diagnosis.explanation}
            </p>
            {diagnosis.recommendedActions.length > 0 && (
              <div className="mt-5 rounded-2xl bg-[#F2F4EA] p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#1F3527]">
                  <ShieldCheck className="size-4 text-[#21633A]" /> Recommended
                  actions
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#68756B]">
                  {diagnosis.recommendedActions.map((action, index) => (
                    <li key={`${index}-${action}`} className="flex gap-2">
                      <span className="text-[#21633A]">•</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : report.processingStatus === 'failed' ? (
          <p className="mt-3 text-sm leading-6 text-[#68756B]">
            This image could not be analyzed. Try a clear, well-lit crop image.
          </p>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-sm leading-6 text-[#68756B]">
            <LoaderCircle className="size-4 animate-spin" /> The report will
            update as soon as analysis finishes.
          </p>
        )}
        <p className="mt-5 border-t border-[#D4DAC8] pt-4 text-xs text-[#68756B]">
          Submitted {formatDate(report.requestedAt)}
        </p>
      </div>
    </aside>
  );
}

export function DiseaseDetectionView() {
  const profileQuery = useCurrentProfile();
  const reportsQuery = useMyDiseaseReports();
  const createReport = useCreateDiseaseReport();
  const deleteReport = useDeleteDiseaseReport();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const reports = useMemo(
    () =>
      [...(reportsQuery.data ?? [])].sort(
        (a, b) =>
          new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
      ),
    [reportsQuery.data]
  );
  const selectedReport = selectedReportId
    ? reports.find((report) => report._id === selectedReportId)
    : undefined;

  function acceptFile(file?: File) {
    if (!file) return;
    createReport.reset();
    const validationMessage = validateImage(file);
    if (validationMessage) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError(validationMessage);
      return;
    }
    setFileError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function submitImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile || !profileQuery.data?._id) return;
    try {
      const report = await createReport.mutateAsync({
        profileId: profileQuery.data._id,
        image: selectedFile,
      });
      setSelectedReportId(report._id);
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch {
      return;
    }
  }

  async function removeReport(id: string) {
    try {
      await deleteReport.mutateAsync(id);
      if (selectedReportId === id) setSelectedReportId(null);
      setConfirmDeleteId(null);
    } catch {
      return;
    }
  }

  return (
    <AppShell title="Disease Detection">
      <div className="mx-auto max-w-[1440px]">
        <PageIntro title="Plant disease detection" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
          <form onSubmit={submitImage} className={`${cardClass} p-5 sm:p-7`}>
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#E7EBDA] text-[#132A1D]">
                <ImageUp className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-[#132A1D]">Crop image</h3>
                <p className="mt-1 text-xs text-[#68756B]">
                  JPEG, PNG, or WebP · up to 5 MiB
                </p>
              </div>
            </div>

            <label
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                )
                  setIsDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                acceptFile(event.dataTransfer.files[0]);
              }}
              className={`flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[1.25rem] border-2 border-dashed px-6 text-center transition-colors ${isDragging ? 'border-[#21633A] bg-[#E2F2E8]' : 'border-[#AEB8A5] bg-[#F2F4EA]'}`}
            >
              <Input
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                className="sr-only"
                onChange={(event) => acceptFile(event.currentTarget.files?.[0])}
                aria-label="Choose crop image"
              />
              <span className="flex size-14 items-center justify-center rounded-full bg-[#FDFDF8] text-[#132A1D] shadow-sm">
                <Upload className="size-6" />
              </span>
              <span className="mt-5 font-semibold text-[#1F3527]">
                Drop an image here or choose a file
              </span>
              <span className="mt-2 text-xs text-[#68756B]">
                Use a clear, well-lit photo of the affected plant.
              </span>
              <span className="mt-5 rounded-full border border-[#D4DAC8] bg-[#FDFDF8] px-5 py-2 text-sm font-semibold text-[#132A1D]">
                Browse files
              </span>
            </label>

            {fileError && (
              <p role="alert" className="mt-3 text-sm text-[#B42318]">
                {fileError}
              </p>
            )}
            {selectedFile && previewUrl && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#D4DAC8] p-3">
                <div
                  role="img"
                  aria-label={`Preview of ${selectedFile.name}`}
                  className="size-14 shrink-0 rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url("${previewUrl}")` }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1F3527]">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs text-[#68756B]">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MiB · Ready
                    to analyze
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove image"
                  className="size-9 rounded-full text-[#68756B] hover:bg-[#FDECEA] hover:text-[#B42318]"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                    setFileError('');
                  }}
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}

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
            {createReport.isError && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                {errorMessage(createReport.error)}
              </p>
            )}
            <div className="mt-6 flex justify-end">
              <Button
                type="submit"
                disabled={
                  !selectedFile ||
                  createReport.isPending ||
                  profileQuery.isPending ||
                  !profileQuery.data?._id
                }
                className="h-12 rounded-full bg-[#132A1D] px-6 font-semibold text-[#FDFDF8] hover:bg-[#1F3527] cursor-pointer disabled:cursor-not-allowed disabled:bg-[#132A1D]/50 disabled:text-[#FDFDF8]/50"
              >
                {createReport.isPending ? 'Uploading…' : 'Analyze image'}{' '}
                <Microscope className="size-4" />
              </Button>
            </div>
          </form>

          {selectedReport ? (
            <DiagnosisPanel report={selectedReport} />
          ) : reportsQuery.isPending ? (
            <div
              className="min-h-80 animate-pulse rounded-[1.5rem] bg-[#F2F4EA]"
              role="status"
              aria-label="Loading disease reports"
            />
          ) : reportsQuery.isError && !reportsQuery.data ? (
            <div
              className={`${cardClass} flex min-h-80 flex-col justify-center p-6`}
            >
              <p role="alert" className="text-sm text-[#B42318]">
                {errorMessage(reportsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4 w-fit rounded-full"
                onClick={() => void reportsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : (
            <div
              className={`${cardClass} flex min-h-80 flex-col items-center justify-center p-6 text-center`}
            >
              <Image
                src="/icons/disease_plant.png"
                alt=""
                width={512}
                height={512}
                className="size-32 object-contain"
              />
              <h3 className="mt-5 text-xl font-semibold text-[#132A1D]">
                Your diagnosis will appear here
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#68756B]">
                Upload a crop image to create your first disease report.
              </p>
            </div>
          )}
        </div>

        <section className="mt-8">
          <div className="mb-4 flex items-center gap-3">
            <Microscope className="size-5 text-[#132A1D]" />
            <div>
              <h3 className="font-semibold text-[#132A1D]">
                Past disease reports
              </h3>
              <p className="mt-1 text-xs text-[#68756B]">
                Reports update automatically while analysis is running.
              </p>
            </div>
          </div>
          {reportsQuery.isPending ? (
            <div
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
              role="status"
              aria-label="Loading disease reports"
            >
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className={`${cardClass} h-48 animate-pulse bg-[#F2F4EA]`}
                />
              ))}
            </div>
          ) : reportsQuery.isError && !reportsQuery.data ? (
            <div className={`${cardClass} p-5`}>
              <p role="alert" className="text-sm text-[#B42318]">
                {errorMessage(reportsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3 rounded-full"
                onClick={() => void reportsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : reports.length === 0 ? (
            <div
              className={`${cardClass} p-7 text-center text-sm text-[#68756B]`}
            >
              No reports yet. Your uploaded images and results will appear here.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {reports.map((report) => (
                <article
                  key={report._id}
                  className={`${cardClass} overflow-hidden shadow-sm ${selectedReport?._id === report._id ? 'ring-2 ring-[#21633A]' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedReportId(report._id)}
                    className="block w-full text-left"
                  >
                    <div
                      role="img"
                      aria-label="Uploaded crop image"
                      className="h-36 bg-cover bg-center"
                      style={{ backgroundImage: `url("${report.image.url}")` }}
                    />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="truncate font-semibold text-[#1F3527]">
                            {report.diagnosisResult?.disease ??
                              (report.processingStatus === 'failed'
                                ? 'Analysis failed'
                                : 'Plant health check')}
                          </h4>
                          <p className="mt-1 text-xs text-[#68756B]">
                            {formatDate(report.requestedAt)}
                          </p>
                        </div>
                        <StatusPill status={report.processingStatus} />
                      </div>
                    </div>
                  </button>
                  <div className="flex justify-end border-t border-[#D4DAC8] px-3 py-2">
                    {confirmDeleteId === report._id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#B42318]">
                          Delete report?
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-7 rounded-full px-2 text-xs"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={deleteReport.isPending}
                          className="h-7 rounded-full px-2 text-xs"
                          onClick={() => void removeReport(report._id)}
                        >
                          {deleteReport.isPending ? 'Deleting…' : 'Confirm'}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete report from ${formatDate(report.requestedAt)}`}
                        className="size-8 cursor-pointer rounded-full text-[#68756B] hover:bg-[#FDECEA] hover:text-[#B42318]"
                        onClick={() => {
                          deleteReport.reset();
                          setConfirmDeleteId(report._id);
                        }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          {deleteReport.isError && (
            <p role="alert" className="mt-3 text-sm text-[#B42318]">
              {errorMessage(deleteReport.error)}
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
