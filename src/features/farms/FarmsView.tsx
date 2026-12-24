'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ApiError } from '@/shared/api/api-error';
import { AppShell } from '@/features/shared/AppShell';
import { PageIntro, cardClass, inputClass } from '@/features/shared/shared';
import {
  farmFormSchema,
  type FarmFormInput,
  type FarmFormValues,
} from './schemas';
import {
  useCreateFarm,
  useDeleteFarm,
  useMyFarms,
  useUpdateFarm,
} from './queries';
import type { Farm } from './types';

const unitLabels = {
  acre: 'acres',
  hectare: 'hectares',
  bigha: 'bigha',
  katha: 'katha',
} as const;

function displayError(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Something went wrong. Please try again.';
}

export function FarmsView() {
  const farmsQuery = useMyFarms();
  const createFarm = useCreateFarm();
  const updateFarm = useUpdateFarm();
  const deleteFarm = useDeleteFarm();
  const [formOpen, setFormOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const form = useForm<FarmFormInput, unknown, FarmFormValues>({
    resolver: zodResolver(farmFormSchema),
    defaultValues: { name: '', location: '', area: 1, areaUnit: 'acre' },
  });

  function openCreateForm() {
    createFarm.reset();
    updateFarm.reset();
    deleteFarm.reset();
    setEditingFarm(null);
    form.reset({ name: '', location: '', area: 1, areaUnit: 'acre' });
    setFormOpen(true);
  }

  function openEditForm(farm: Farm) {
    createFarm.reset();
    updateFarm.reset();
    deleteFarm.reset();
    setEditingFarm(farm);
    form.reset({
      name: farm.name,
      location: farm.location,
      area: farm.area,
      areaUnit: farm.areaUnit,
    });
    setFormOpen(true);
  }

  async function submit(values: FarmFormValues) {
    try {
      if (editingFarm) {
        await updateFarm.mutateAsync({ id: editingFarm._id, input: values });
      } else {
        await createFarm.mutateAsync(values);
      }
    } catch {
      return;
    }
    setFormOpen(false);
    setEditingFarm(null);
    form.reset({ name: '', location: '', area: 1, areaUnit: 'acre' });
  }

  async function removeFarm(id: string) {
    try {
      await deleteFarm.mutateAsync(id);
      setConfirmDeleteId(null);
    } catch {
      return;
    }
  }

  const mutationError =
    createFarm.error ?? updateFarm.error ?? deleteFarm.error;
  const isSaving = createFarm.isPending || updateFarm.isPending;

  return (
    <AppShell title="Farms">
      <div className="mx-auto max-w-[1200px]">
        <PageIntro
          title="Your farms"
          description="Keep your field locations and areas organized in one place."
          aside={
            <Button
              type="button"
              onClick={openCreateForm}
              className="h-11 rounded-full bg-[#132A1D] px-5 text-[#FDFDF8] hover:bg-[#1F3527]"
            >
              <Plus className="size-4" /> Add farm
            </Button>
          }
        />

        {formOpen && (
          <form
            onSubmit={form.handleSubmit(submit)}
            className={`${cardClass} mb-6 p-5 sm:p-7`}
          >
            <div className="mb-5">
              <h3 className="font-semibold text-[#132A1D]">
                {editingFarm ? 'Edit farm' : 'Add a farm'}
              </h3>
              <p className="mt-1 text-sm text-[#68756B]">
                Enter the farm name, location, and measured area.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                  Farm name
                </span>
                <Input
                  {...form.register('name')}
                  className={inputClass}
                  maxLength={100}
                  aria-invalid={Boolean(form.formState.errors.name)}
                />
                {form.formState.errors.name && (
                  <span
                    role="alert"
                    className="mt-1 block text-xs text-[#B42318]"
                  >
                    {form.formState.errors.name.message ??
                      'Use 2–100 characters.'}
                  </span>
                )}
              </label>
              <label>
                <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                  Location
                </span>
                <Input
                  {...form.register('location')}
                  className={inputClass}
                  maxLength={300}
                  aria-invalid={Boolean(form.formState.errors.location)}
                />
                {form.formState.errors.location && (
                  <span
                    role="alert"
                    className="mt-1 block text-xs text-[#B42318]"
                  >
                    {form.formState.errors.location.message ??
                      'Use 2–300 characters.'}
                  </span>
                )}
              </label>
              <label>
                <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                  Area
                </span>
                <Input
                  {...form.register('area')}
                  type="number"
                  min="0.01"
                  step="any"
                  className={inputClass}
                  aria-invalid={Boolean(form.formState.errors.area)}
                />
                {form.formState.errors.area && (
                  <span
                    role="alert"
                    className="mt-1 block text-xs text-[#B42318]"
                  >
                    {form.formState.errors.area.message}
                  </span>
                )}
              </label>
              <label>
                <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                  Area unit
                </span>
                <Select
                  value={form.watch('areaUnit')}
                  onValueChange={(value) => {
                    if (value) {
                      form.setValue(
                        'areaUnit',
                        value as FarmFormInput['areaUnit'],
                        {
                          shouldDirty: true,
                          shouldValidate: true,
                        }
                      );
                    }
                  }}
                >
                  <SelectTrigger className={inputClass}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="acre">Acre</SelectItem>
                    <SelectItem value="hectare">Hectare</SelectItem>
                    <SelectItem value="bigha">Bigha</SelectItem>
                    <SelectItem value="katha">Katha</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            {mutationError && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                {displayError(mutationError)}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-[#132A1D] px-5 text-[#FDFDF8] hover:bg-[#1F3527]"
              >
                {isSaving
                  ? 'Saving…'
                  : editingFarm
                    ? 'Save changes'
                    : 'Create farm'}
              </Button>
            </div>
          </form>
        )}

        {farmsQuery.isError && farmsQuery.data && (
          <p role="status" className="mb-4 text-sm text-[#8A5A16]">
            Couldn’t refresh your farms. Showing the last saved data.
          </p>
        )}

        {farmsQuery.isPending ? (
          <div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            role="status"
            aria-label="Loading farms"
          >
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className={`${cardClass} h-48 animate-pulse bg-[#F2F4EA]`}
              />
            ))}
          </div>
        ) : farmsQuery.isError && !farmsQuery.data ? (
          <div className={`${cardClass} p-6`}>
            <p role="alert" className="text-sm text-[#B42318]">
              {displayError(farmsQuery.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-full"
              onClick={() => void farmsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : farmsQuery.data.length === 0 ? (
          <div
            className={`${cardClass} flex flex-col items-center px-6 py-12 text-center`}
          >
            <Image
              src="/icons/tractor.png"
              alt=""
              width={512}
              height={512}
              className="size-24 object-contain"
            />
            <h3 className="mt-4 text-lg font-semibold text-[#132A1D]">
              Add your first farm
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#68756B]">
              Save a farm’s name, location, and area to keep your farming
              activity organized.
            </p>
            <Button
              type="button"
              onClick={openCreateForm}
              className="mt-5 rounded-full bg-[#132A1D] px-5 text-[#FDFDF8] hover:bg-[#1F3527]"
            >
              Add farm
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {farmsQuery.data.map((farm) => (
              <article key={farm._id} className={`${cardClass} p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold text-[#132A1D]">
                      {farm.name}
                    </h3>
                    <p className="mt-2 flex items-start gap-2 text-sm text-[#68756B]">
                      <MapPin className="mt-0.5 size-4 shrink-0" />
                      <span>{farm.location}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#E7EBDA] px-3 py-1.5 text-xs font-semibold text-[#1F3527]">
                    {farm.area} {unitLabels[farm.areaUnit]}
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#D4DAC8] pt-4">
                  {confirmDeleteId === farm._id ? (
                    <>
                      <span className="text-xs text-[#B42318]">
                        Delete this farm?
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={deleteFarm.isPending}
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => void removeFarm(farm._id)}
                        >
                          {deleteFarm.isPending
                            ? 'Deleting…'
                            : 'Confirm delete'}
                        </Button>
                      </div>
                      {deleteFarm.isError && (
                        <p
                          role="alert"
                          className="mt-2 w-full text-xs text-[#B42318]"
                        >
                          {displayError(deleteFarm.error)}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-[#68756B]">
                        Farm record
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => openEditForm(farm)}
                        >
                          <Pencil className="size-3.5" /> Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-8 rounded-full px-3 text-xs text-[#B42318] hover:bg-[#FDECEA] hover:text-[#B42318]"
                          onClick={() => {
                            deleteFarm.reset();
                            setConfirmDeleteId(farm._id);
                          }}
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
