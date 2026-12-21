'use client';

import { CheckCircle2, Mail, LockKeyhole, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

import {
  AuthField,
  AuthShell,
  AuthToggle,
  SubmitButton,
  authLinkClass,
} from '@/features/auth/AuthShell';
import { Heading } from './AuthHeading';
import { ApiError } from '@/shared/api/api-error';
import { register, resendVerificationEmail } from './api';
import { passwordSchema } from './schemas';

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const values = new FormData(event.currentTarget);
    const password = String(values.get('password') ?? '');
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      setError(
        passwordResult.error.issues[0]?.message ?? 'Enter a valid password.'
      );
      return;
    }
    if (password !== String(values.get('confirm') ?? '')) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register({
        name: String(values.get('name') ?? '').trim(),
        email: String(values.get('email') ?? '').trim(),
        password,
      });
      setRegisteredEmail(String(values.get('email') ?? '').trim());
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to create your account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function resendVerification() {
    setResending(true);
    setResendError('');
    setResendMessage('');
    try {
      await resendVerificationEmail(registeredEmail);
      setResendMessage(
        'If the account is still unverified, a new email is on its way.'
      );
    } catch (cause) {
      setResendError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to resend the email right now. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  if (registeredEmail) {
    return (
      <AuthShell>
        <section
          className="py-8 text-center sm:py-12"
          aria-labelledby="registration-success-title"
        >
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-[#E7F3E9] text-[#21633A]">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </div>
          <h1
            id="registration-success-title"
            className="text-3xl font-semibold text-[#132A1D] sm:text-4xl"
          >
            Check your inbox
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#68756B] sm:text-base">
            Your account is ready. We sent a verification link to:
          </p>
          <p className="mt-2 break-all text-base font-semibold text-[#132A1D] sm:text-lg">
            {registeredEmail}
          </p>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-[#68756B]">
            Open the link in that email to verify your account. If it doesn’t
            arrive soon, check your spam or junk folder.
          </p>

          <div className="mt-8 space-y-4">
            <Button
              type="button"
              onClick={resendVerification}
              disabled={resending}
              aria-busy={resending}
              className="h-12 w-full rounded-full bg-[#132A1D] text-sm font-semibold text-[#FDFDF8] hover:bg-[#1F3527]"
            >
              {resending ? 'Sending…' : 'Resend verification email'}
            </Button>
            {resendMessage && (
              <p role="status" className="text-sm text-[#21633A]">
                {resendMessage}
              </p>
            )}
            {resendError && (
              <p role="alert" className="text-sm text-[#B42318]">
                {resendError}
              </p>
            )}
          </div>

          <p className="mt-8 text-sm text-[#68756B]">
            Already verified?{' '}
            <Link href="/login" className={authLinkClass}>
              Log in
            </Link>
          </p>
        </section>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthToggle active="register" />
      <Heading
        title="Create An Account"
        copy="Start using AI-powered insights for better farming decisions."
      />
      <form onSubmit={submit} className="space-y-5">
        <AuthField
          name="name"
          label="Full Name"
          autoComplete="name"
          placeholder="Your name"
          icon={<UserRound className="size-4" />}
          required
          minLength={1}
          maxLength={100}
        />
        <AuthField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="farmer@example.com"
          icon={<Mail className="size-4" />}
          required
        />
        <AuthField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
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
        <p className="-mt-3 text-xs text-[#68756B]">
          Use 8–100 characters, including an uppercase letter, a number, and a
          special character.
        </p>
        <AuthField
          name="confirm"
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          placeholder="Enter it again"
          icon={<LockKeyhole className="size-4" />}
          required
          minLength={8}
          maxLength={100}
        />
        <SubmitButton loading={loading}>Create an Account</SubmitButton>
      </form>
      <p className="mt-7 text-center text-sm text-[#68756B]">
        Already have an account?{' '}
        <Link href="/login" className={authLinkClass}>
          Log In
        </Link>
      </p>
    </AuthShell>
  );
}
