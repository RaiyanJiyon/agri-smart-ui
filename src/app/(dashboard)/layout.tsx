import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
