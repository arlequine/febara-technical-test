'use client';

import { Navbar } from './Navbar';
import { ProtectedRoute } from './ProtectedRoute';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="min-h-[100dvh] bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
