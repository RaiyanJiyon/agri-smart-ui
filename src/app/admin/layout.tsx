import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { AdminShell } from '@/features/admin/AdminShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireAdmin>
      <AdminShell>{children}</AdminShell>
    </ProtectedRoute>
  );
}
