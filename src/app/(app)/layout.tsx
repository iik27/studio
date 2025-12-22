'use client';

import { useEffect, useState } from 'react';
import AppHeader from '@/components/layout/app-header';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { DataProvider } from '@/context/data-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userRole, setUserRole] = useState<'admin' | 'cashier' | null>(null);

  useEffect(() => {
    // This code runs on the client-side
    const role = localStorage.getItem('userRole') as 'admin' | 'cashier' | null;
    setUserRole(role || 'cashier'); // Default to cashier if not found for safety
  }, []);

  if (userRole === null) {
    // Render a loading state while waiting for the role from localStorage
    return (
      <div className="flex min-h-screen">
        <Skeleton className="hidden md:block w-56 h-screen" />
        <div className="flex-1 flex flex-col">
          <Skeleton className="h-14 w-full border-b" />
          <div className="flex-1 p-8">
            <Skeleton className="h-full w-full" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <DataProvider>
      <SidebarProvider defaultOpen={true}>
        <AppSidebar userRole={userRole} />
        <SidebarInset>
            <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
              <SidebarTrigger />
              <AppHeader />
            </header>
            <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
              {children}
            </main>
        </SidebarInset>
      </SidebarProvider>
    </DataProvider>
  );
}
