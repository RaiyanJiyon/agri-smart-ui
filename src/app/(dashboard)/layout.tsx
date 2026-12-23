import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <SidebarProvider defaultOpen>{children}</SidebarProvider>
    </ProtectedRoute>
  );
}
