'use client';

import { Check, KeyRound, LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthField, AuthShell, SubmitButton } from './AuthShell';
import { Heading } from './AuthHeading';
import { ApiError } from '@/shared/api/api-error';
import { resetPassword } from './api';
import { passwordSchema } from './schemas';

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!token) {
      setError(
        'This reset link is missing its token. Request a new password reset email.'
      );
      return;
    }
    const values = new FormData(event.currentTarget);
    const newPassword = String(values.get('password') ?? '');
    const passwordResult = passwordSchema.safeParse(newPassword);
    if (!passwordResult.success) {
      setError(
        passwordResult.error.issues[0]?.message ?? 'Enter a valid password.'
      );
      return;
    }
    if (newPassword !== String(values.get('confirm') ?? '')) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, newPassword);
      setComplete(true);
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to reset your password.'
      );
    } finally {
      setLoading(false);
    }
  }

  if (complete) {
    return (
      <AuthShell>
        <div className="text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#E7EBDA] text-[#132A1D]">
            <Check className="size-7" />
          </span>
          <Heading
            title="Password Updated"
            copy="Your password has been changed. Log in with your new password."
          />
          <Link
            href="/login"
            className="font-semibold text-[#1F3527] underline-offset-4 hover:underline"
          >
            Go to Log In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-full bg-[#E7EBDA] text-[#132A1D]">
        <KeyRound className="size-5" />
      </div>
      <Heading
        title="Set a New Password"
        copy="Choose a secure password you haven’t used before."
      />
      <form onSubmit={submit} className="space-y-5">
        {!token && (
          <p role="alert" className="text-sm text-[#B42318]">
            This reset link is missing its token. Request a new reset email.
          </p>
        )}
        <AuthField
          name="password"
          label="New Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          icon={<LockKeyhole className="size-4" />}
          required
          minLength={8}
          maxLength={100}
        />
        <p className="-mt-3 text-xs text-[#68756B]">
          Use 8–100 characters, including an uppercase letter, a number, and a
          special character.
        </p>
        <AuthField
          name="confirm"
          label="Confirm New Password"
          type="password"
          autoComplete="new-password"
          placeholder="Enter it again"
          icon={<LockKeyhole className="size-4" />}
          required
          minLength={8}
          maxLength={100}
        />
        {error && (
          <p role="alert" className="text-sm text-[#B42318]">
            {error}
          </p>
        )}
        <SubmitButton loading={loading} disabled={!token}>
          Reset Password
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
