import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute requireAdmin>{children}</ProtectedRoute>;
}
