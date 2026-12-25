'use client';

import { Mail, LockKeyhole } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import {
  AuthField,
  AuthShell,
  AuthToggle,
  SubmitButton,
  authLinkClass,
} from '@/features/auth/AuthShell';
import { Heading } from './AuthHeading';
import { ApiError } from '@/shared/api/api-error';
import { login } from './api';
import { useAuthStore } from './store';

function getSafeDestination(path: string | null) {
  if (!path?.startsWith('/')) return '/dashboard';
  try {
    const destination = new URL(path, window.location.origin);
    if (destination.origin !== window.location.origin) return '/dashboard';
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return '/dashboard';
  }
}

function isAdminDestination(path: string) {
  return path === '/admin' || path.startsWith('/admin/');
}

function getRoleDestination(requestedPath: string | null) {
  const role = useAuthStore.getState().identity?.role;
  const destination = getSafeDestination(requestedPath);
  if (role === 'admin') {
    return isAdminDestination(destination) ? destination : '/admin';
  }
  return isAdminDestination(destination) ? '/dashboard' : destination;
}

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const values = new FormData(event.currentTarget);
    try {
      await login({
        email: String(values.get('email') ?? '').trim(),
        password: String(values.get('password') ?? ''),
      });
      queryClient.clear();
      const requestedPath = new URLSearchParams(window.location.search).get(
        'next'
      );
      router.replace(getRoleDestination(requestedPath));
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Unable to log in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <AuthToggle active="login" />
      <Heading
        title="Welcome Back"
        copy="Log in to continue growing smarter with AgriSmart."
      />
      <form onSubmit={submit} className="space-y-5">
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
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={<LockKeyhole className="size-4" />}
          required
        />
        {error && (
          <p role="alert" className="text-sm text-[#B42318]">
            {error}
          </p>
        )}
        <div className="flex items-center justify-end gap-4 text-xs text-[#68756B]">
          <Link href="/forgot-password" className={authLinkClass}>
            Forgot password?
          </Link>
        </div>
        <SubmitButton loading={loading}>Log In</SubmitButton>
      </form>
      <p className="mt-7 text-center text-sm text-[#68756B]">
        Don&apos;t have an account?{' '}
        <Link href="/register" className={authLinkClass}>
          Sign Up
        </Link>
      </p>
    </AuthShell>
  );
}
