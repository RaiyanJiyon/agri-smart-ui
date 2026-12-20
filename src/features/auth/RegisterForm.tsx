'use client';

import { Mail, LockKeyhole, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';

import {
  AuthField,
  AuthShell,
  AuthToggle,
  SubmitButton,
  authLinkClass,
} from '@/features/auth/AuthShell';
import { Heading } from './AuthHeading';
import { ApiError } from '@/shared/api/api-error';
import { register } from './api';
import { passwordSchema } from './schemas';

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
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
      setSuccess(
        'Account created. Open the verification link sent to your email, then log in.'
      );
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
      {success && (
        <p className="mt-3 text-center text-sm text-[#21633A]">
          {success}{' '}
          <Link
            href={`/verify-email?email=${encodeURIComponent(registeredEmail)}`}
            className="font-semibold underline"
          >
            Resend verification
          </Link>
        </p>
      )}
      <p className="mt-7 text-center text-sm text-[#68756B]">
        Already have an account?{' '}
        <Link href="/login" className={authLinkClass}>
          Log In
        </Link>
      </p>
    </AuthShell>
  );
}
