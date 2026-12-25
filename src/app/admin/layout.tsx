import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppShell } from '@/features/shared/AppShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireAdmin>
      <SidebarProvider defaultOpen>
        <AppShell title="Admin">{children}</AppShell>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
