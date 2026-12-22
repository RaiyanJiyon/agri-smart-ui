'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AppShell } from '@/features/shared/AppShell';
import { PageIntro, cardClass, inputClass } from '@/features/shared/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/shared/api/api-error';
import {
  profileFormSchema,
  type ProfileFormInput,
  type ProfileFormValues,
} from './schemas';
import { useCurrentProfile, useUpdateCurrentProfile } from './queries';

const fields = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name' },
  {
    name: 'phone',
    label: 'Phone number',
    autoComplete: 'tel',
    placeholder: '01XXXXXXXXX',
  },
  { name: 'address', label: 'Address', autoComplete: 'street-address' },
  { name: 'avatar', label: 'Avatar image URL', autoComplete: 'url' },
] as const;

export function ProfileView() {
  const profileQuery = useCurrentProfile();
  const updateProfile = useUpdateCurrentProfile();
  const form = useForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      address: '',
      avatar: '',
    },
  });

  useEffect(() => {
    const profile = profileQuery.data;
    if (!profile) return;
    form.reset({
      firstName: profile.firstName ?? '',
      lastName: profile.lastName ?? '',
      phone: profile.phone ?? '',
      address: profile.address ?? '',
      avatar: profile.avatar ?? '',
    });
  }, [form, profileQuery.data]);

  async function submit(values: ProfileFormValues) {
    updateProfile.reset();
    form.clearErrors('root');
    if (Object.values(values).every((value) => value === undefined)) {
      form.setError('root', {
        type: 'manual',
        message: 'Add at least one profile detail before saving.',
      });
      return;
    }
    await updateProfile.mutateAsync(values);
  }

  return (
    <AppShell title="Profile">
      <div className="mx-auto max-w-3xl">
        <PageIntro
          title="Your profile"
          description="Keep your contact and farm account details up to date."
        />

        {profileQuery.isPending ? (
          <div className={`${cardClass} p-6`} role="status">
            Loading profile…
          </div>
        ) : profileQuery.isError && !profileQuery.data ? (
          <div className={`${cardClass} p-6`}>
            <p role="alert" className="text-sm text-[#B42318]">
              {profileQuery.error instanceof ApiError
                ? profileQuery.error.message
                : 'Unable to load your profile.'}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-full"
              onClick={() => void profileQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <form
            onSubmit={form.handleSubmit(submit)}
            className={`${cardClass} p-5 sm:p-7`}
          >
            {profileQuery.isError && (
              <p role="status" className="mb-4 text-sm text-[#8A5A16]">
                Couldn’t refresh your profile. Showing the last saved details.
              </p>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((field) => {
                const error = form.formState.errors[field.name]?.message;
                return (
                  <label
                    key={field.name}
                    className={
                      field.name === 'address' || field.name === 'avatar'
                        ? 'sm:col-span-2'
                        : ''
                    }
                  >
                    <span className="mb-2 block text-sm font-medium text-[#1F3527]">
                      {field.label}
                    </span>
                    <Input
                      {...form.register(field.name)}
                      type={
                        field.name === 'phone'
                          ? 'tel'
                          : field.name === 'avatar'
                            ? 'url'
                            : 'text'
                      }
                      autoComplete={field.autoComplete}
                      placeholder={
                        'placeholder' in field ? field.placeholder : undefined
                      }
                      maxLength={
                        field.name === 'address'
                          ? 300
                          : field.name === 'firstName' ||
                              field.name === 'lastName'
                            ? 50
                            : undefined
                      }
                      aria-invalid={Boolean(error)}
                      className={inputClass}
                    />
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

            {form.formState.errors.root && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                {form.formState.errors.root.message}
              </p>
            )}
            {updateProfile.isError && (
              <p role="alert" className="mt-4 text-sm text-[#B42318]">
                {updateProfile.error instanceof ApiError
                  ? updateProfile.error.message
                  : 'Unable to save your profile. Please try again.'}
              </p>
            )}
            {updateProfile.isSuccess && (
              <p role="status" className="mt-4 text-sm text-[#21633A]">
                Profile updated.
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <Button
                type="submit"
                disabled={updateProfile.isPending}
                className="h-11 rounded-full bg-[#132A1D] px-6 text-[#FDFDF8] hover:bg-[#1F3527]"
              >
                {updateProfile.isPending ? 'Saving…' : 'Save profile'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
