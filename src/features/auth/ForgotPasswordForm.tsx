'use client';

import { Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';

import {
  AuthField,
  AuthShell,
  SubmitButton,
  authLinkClass,
} from '@/features/auth/AuthShell';
import { requestPasswordReset } from './api';
import { ApiError } from '@/shared/api/api-error';

function Heading({ title, copy }: { title: string; copy?: string }) {
  return (
    <div className="mb-8 text-center">
      <h1 className="text-3xl font-semibold text-[#132A1D] sm:text-4xl">
        {title}
      </h1>
      {copy && (
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#68756B]">
          {copy}
        </p>
      )}
    </div>
  );
}

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const values = new FormData(event.currentTarget);
    try {
      await requestPasswordReset(String(values.get('email') ?? '').trim());
      setSent(true);
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to request a reset email. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <Heading
        title="Forgot Your Password?"
        copy="Enter your email and we’ll send you a secure link to reset your password."
      />
      <form onSubmit={submit} className="space-y-6">
        <AuthField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="farmer@example.com"
          icon={<Mail className="size-4" />}
          required
        />
        {error && (
          <p role="alert" className="text-sm text-[#B42318]">
            {error}
          </p>
        )}
        {sent && (
          <p role="status" className="text-sm text-[#21633A]">
            If an account matches that email, a password reset link has been
            sent.
          </p>
        )}
        <SubmitButton loading={loading}>Send Reset Link</SubmitButton>
      </form>
      <p className="mt-7 text-center text-sm">
        <Link href="/login" className={authLinkClass}>
          Back to Log In
        </Link>
      </p>
    </AuthShell>
  );
}
