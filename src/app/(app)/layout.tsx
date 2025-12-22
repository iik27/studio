'use client';

import AppHeader from '@/components/layout/app-header';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { DataProvider } from '@/context/data-context';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In a real app, this would come from an authentication context/provider.
  const userRole = 'cashier'; 

  return (
    <DataProvider>
      <SidebarProvider defaultOpen={false}>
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
