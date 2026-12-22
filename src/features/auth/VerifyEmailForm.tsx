'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthShell } from '@/features/auth/AuthShell';
import { ApiError } from '@/shared/api/api-error';
import { resendVerificationEmail, verifyEmail } from './api';

export function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function verify() {
    if (!token) {
      setError(
        'This verification link is missing its token. Request a new email below.'
      );
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await verifyEmail(token);
      setMessage('Your email is verified. You can log in now.');
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to verify this email.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (!email.trim()) {
      setError('Enter the email address you registered with.');
      return;
    }
    setResending(true);
    setError('');
    setMessage('');
    try {
      await resendVerificationEmail(email.trim());
      setMessage(
        'If the account is unverified, a new verification email has been sent.'
      );
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to resend the verification email.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthShell>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold text-[#132A1D] sm:text-4xl">
          Verify Your Email
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#68756B]">
          Open the verification link sent to your email. The link contains a
          secure token.
        </p>
      </div>
      <div className="space-y-5">
        {token && (
          <Button
            type="button"
            disabled={loading}
            onClick={verify}
            className="h-13 w-full rounded-full bg-[#132A1D] text-sm font-semibold text-[#FDFDF8] hover:bg-[#1F3527]"
          >
            {loading ? 'Please wait…' : 'Verify Email'}
          </Button>
        )}
        {error && (
          <p role="alert" className="text-sm text-[#B42318]">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-[#21633A]">
            {message}
          </p>
        )}
        <label className="block text-sm font-medium text-[#1F3527]">
          Email address
          <span className="relative mt-2 block">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#68756B]" />
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 w-full rounded-2xl border border-[#D4DAC8] bg-[#FDFDF8] pl-11 pr-4 text-sm outline-none focus:border-[#132A1D] focus:ring-4 focus:ring-[#132A1D]/10"
            />
          </span>
        </label>
        <p className="text-center text-sm text-[#68756B]">
          Didn&apos;t get the email?{' '}
          <Button
            type="button"
            variant="link"
            disabled={resending}
            onClick={resend}
            className="h-auto p-0 font-semibold text-[#1F3527]"
          >
            {resending ? 'Sending…' : 'Resend verification email'}
          </Button>
        </p>
        <p className="text-center text-sm">
          <Link
            href="/login"
            className="font-semibold text-[#1F3527] underline-offset-4 hover:underline"
          >
            Back to Log In
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
